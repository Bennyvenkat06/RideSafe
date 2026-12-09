import { NextRequest } from "next/server";
import { handle } from "../../../lib/api";
export const dynamic = "force-dynamic";
type Context = { params: Promise<{ resource: string }> };
export async function GET(req: NextRequest, ctx: Context) {
  return handle(req, (await ctx.params).resource);
}
export const POST = GET;
