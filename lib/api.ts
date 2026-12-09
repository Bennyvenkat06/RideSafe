import "server-only";
import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { areas, categories, transitions, type Action } from "./domain";

const cookie = "ridesafe_demo";
const uuid = z.uuid();
const id = z.number().int().positive().max(10000);
const create = z.strictObject({
  mechanicId: id,
  category: z.enum(categories),
  area: z.enum(areas),
});
const mutate = z.strictObject({
  id: uuid,
  action: z.enum(Object.keys(transitions) as [Action, ...Action[]]),
  mechanicId: id.optional(),
  quotePaise: z.number().int().min(100).max(1000000).optional(),
  eta: z.number().int().min(1).max(240).optional(),
});
class Failure extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}
function reply(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
}
function db() {
  if (!process.env.DATABASE_URL) throw new Failure(503, "unavailable");
  return neon(process.env.DATABASE_URL);
}
function token(req: NextRequest) {
  const result = uuid.safeParse(req.cookies.get(cookie)?.value);
  return result.success ? result.data : null;
}
async function body(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (req.headers.get("sec-fetch-site") === "cross-site") throw new Failure(403, "invalid");
  if (origin) {
    let allowed = false;
    try {
      const url = new URL(origin);
      allowed =
        url.host === req.headers.get("host") &&
        url.protocol === req.nextUrl.protocol;
    } catch {
      /* Invalid Origin */
    }
    if (!allowed) throw new Failure(403, "invalid");
  }
  if (
    req.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json"
  )
    throw new Failure(400, "invalid");
  if (Number(req.headers.get("content-length")) > 2048)
    throw new Failure(413, "invalid");
  const reader = req.body?.getReader();
  if (!reader) throw new Failure(400, "invalid");
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > 2048) {
      await reader.cancel();
      throw new Failure(413, "invalid");
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Failure(400, "invalid");
  }
}
export async function handle(req: NextRequest, path: string) {
  try {
    const methods: Record<string, string[]> = {
      mechanics: ["GET"], requests: ["GET", "POST"], session: ["POST"], action: ["POST"]
    };
    if (!Object.hasOwn(methods, path)) return reply({error: "invalid"}, 404);
    if (!methods[path].includes(req.method)) {
      const res = reply({error: "invalid"}, 405);
      res.headers.set("Allow", methods[path].join(", "));
      return res;
    }
    const sql = db();
    const sid = token(req);
    if (req.method === "GET" && path === "mechanics") {
      const rows =
        await sql`SELECT id,name,area,services,available,fee_paise,eta_minutes FROM ridesafe.mechanics WHERE demo ORDER BY available DESC,eta_minutes,id LIMIT 100`;
      return reply(rows);
    }
    if (req.method === "GET" && path === "requests") {
      if (!sid) return reply([]);
      const rows =
        await sql`SELECT r.id,r.mechanic_id,m.name,r.area,r.category,r.status,r.quote_paise,r.eta_minutes,r.created_at,r.updated_at,
        (SELECT json_agg(json_build_object('status',e.status,'time',e.created_at) ORDER BY e.id) FROM ridesafe.request_events e WHERE e.request_id=r.id) AS events
        FROM ridesafe.assistance_requests r JOIN ridesafe.mechanics m ON m.id=r.mechanic_id JOIN ridesafe.demo_sessions s ON s.id=r.session_id
        WHERE s.id=${sid} AND s.expires_at>now() ORDER BY r.created_at DESC LIMIT 12`;
      return reply(rows);
    }
    if (req.method !== "POST") throw new Failure(405, "invalid");
    const data = await body(req);
    if (path === "session") {
      const { fresh } = z
        .strictObject({ fresh: z.boolean().optional() })
        .parse(data);
      if (
        !fresh &&
        sid &&
        (
          await sql`SELECT 1 FROM ridesafe.demo_sessions WHERE id=${sid} AND expires_at>now()`
        ).length
      )
        return reply({ ok: true });
      const [, , sessions] = await sql.transaction([
        sql`SELECT pg_advisory_xact_lock(7438202)`,
        sql`DELETE FROM ridesafe.demo_sessions WHERE expires_at<=now()`,
        sql`INSERT INTO ridesafe.demo_sessions (id) SELECT gen_random_uuid()
          WHERE (SELECT count(*) FROM ridesafe.demo_sessions)<1000 AND
          (SELECT count(*) FROM ridesafe.demo_sessions WHERE created_at>now()-interval '1 minute')<60 RETURNING id`,
      ]);
      if (!sessions.length) throw new Failure(429, "limit");
      const res = reply({ ok: true });
      res.cookies.set(cookie, sessions[0].id, {
        httpOnly: true,
        sameSite: "strict",
        secure:
          process.env.VERCEL === "1" ||
          req.nextUrl.protocol === "https:" ||
          req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ===
            "https",
        path: "/",
        maxAge: 86400,
      });
      return res;
    }
    if (!sid) throw new Failure(401, "session");
    if (path === "requests") {
      const v = create.parse(data);
      const [, rows] = await sql.transaction([
        sql`SELECT id FROM ridesafe.demo_sessions WHERE id=${sid} FOR UPDATE`,
        sql`WITH added AS (
          INSERT INTO ridesafe.assistance_requests(session_id,mechanic_id,category,area)
          SELECT s.id,m.id,${v.category},m.area FROM ridesafe.demo_sessions s CROSS JOIN ridesafe.mechanics m
          WHERE s.id=${sid} AND s.expires_at>now() AND m.id=${v.mechanicId} AND m.available AND m.demo AND m.area=${v.area} AND ${v.category}=ANY(m.services)
          AND (SELECT count(*) FROM ridesafe.assistance_requests WHERE session_id=s.id)<12
          ON CONFLICT DO NOTHING RETURNING id,status)
          INSERT INTO ridesafe.request_events(request_id,status) SELECT id,status FROM added RETURNING request_id AS id`,
      ]);
      if (!rows.length) {
        const active =
          await sql`SELECT 1 FROM ridesafe.demo_sessions WHERE id=${sid} AND expires_at>now()`;
        if (!active.length) throw new Failure(401, "session");
        throw new Failure(409, "requestConflict");
      }
      return reply(rows[0], 201);
    }
    if (path === "action") {
      const v = mutate.parse(data);
      const rule = transitions[v.action];
      if (
        (rule.role === "mechanic") !== (v.mechanicId !== undefined) ||
        (v.action === "quote"
          ? v.quotePaise === undefined || v.eta === undefined
          : v.quotePaise !== undefined || v.eta !== undefined)
      )
        throw new Failure(400, "invalid");
      const rows = await sql`WITH changed AS (
        UPDATE ridesafe.assistance_requests r SET status=${rule.to}, updated_at=now(),
          quote_paise=COALESCE(${v.quotePaise ?? null}::integer,r.quote_paise), eta_minutes=COALESCE(${v.eta ?? null}::integer,r.eta_minutes)
        FROM ridesafe.demo_sessions s WHERE s.id=r.session_id AND s.id=${sid} AND s.expires_at>now()
        AND r.id=${v.id} AND r.status=ANY(${[...rule.from]}::text[]) AND (${v.mechanicId ?? null}::integer IS NULL OR r.mechanic_id=${v.mechanicId ?? null})
        RETURNING r.id,r.status)
        INSERT INTO ridesafe.request_events(request_id,status) SELECT id,status FROM changed RETURNING status`;
      if (!rows.length) {
        const active =
          await sql`SELECT 1 FROM ridesafe.demo_sessions WHERE id=${sid} AND expires_at>now()`;
        if (!active.length) throw new Failure(401, "session");
        throw new Failure(409, "stale");
      }
      return reply(rows[0]);
    }
    throw new Failure(404, "invalid");
  } catch (error) {
    if (error instanceof Failure)
      return reply({ error: error.code }, error.status);
    if (error instanceof z.ZodError) return reply({ error: "invalid" }, 400);
    return reply({ error: "unavailable" }, 503);
  }
}
