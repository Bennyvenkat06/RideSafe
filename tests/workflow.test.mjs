import test from "node:test";
import assert from "node:assert/strict";
const base = process.env.TEST_BASE_URL || "http://127.0.0.1:3100";
function browser() {
  let cookie = "";
  return async (path, data, status = 200) => {
    const r = await fetch(base + "/api/" + path, {
      method: data ? "POST" : "GET",
      headers: { "Content-Type": "application/json", cookie },
      body: JSON.stringify(data),
    });
    const token = r.headers.get("set-cookie");
    if (token) cookie = token.split(";")[0];
    if (status === null) return r.status;
    assert.equal(r.status, status, path + " returned " + r.status);
    return r.json();
  };
}
test("real database session, quotation, progress, isolation and alternative endings", async () => {
  const rider = browser(),
    other = browser();
  assert.deepEqual(await rider("requests"), []);
  const mechanics = await rider("mechanics");
  const area = "KGRCET",
    category = "puncture";
  const match = mechanics.find(
    (m) => m.area === area && m.available && m.services.includes(category),
  );
  const unavailable = mechanics.find((m) => m.area === area && !m.available);
  assert.ok(match && unavailable);
  const mechanicId = match.id;
  await rider("session", {});
  await other("session", {});
  await rider("requests", { area, category, mechanicId: unavailable.id }, 409);
  const input = { area, category, mechanicId };
  const { id } = await rider("requests", input, 201);
  await rider("requests", input, 409);
  assert.deepEqual(await other("requests"), []);
  await other("action", { action: "cancel", id }, 409);
  await rider("action", { id, action: "complete", mechanicId }, 409);
  await rider(
    "action",
    {
      id,
      action: "quote",
      mechanicId: unavailable.id,
      quotePaise: 32000,
      eta: 15,
    },
    409,
  );
  await rider(
    "action",
    { id, action: "quote", mechanicId, quotePaise: -100, eta: 15 },
    400,
  );
  await rider("action", {
    id,
    action: "quote",
    mechanicId,
    quotePaise: 32000,
    eta: 15,
  });
  await rider("action", { id, action: "approve" });
  await rider("action", { id, action: "depart", mechanicId });
  await rider("action", { id, action: "cancel" }, 409);
  await rider("action", { id, action: "arrive", mechanicId });
  await rider("action", { id, action: "complete", mechanicId });
  const [r] = await rider("requests");
  assert.equal(r.quote_paise, 32000);
  assert.equal(r.eta_minutes, 15);
  assert.deepEqual(
    r.events.map((e) => e.status),
    ["REQUESTED", "QUOTED", "APPROVED", "EN_ROUTE", "ARRIVED", "COMPLETED"],
  );
  const cancelled = await rider("requests", input, 201);
  const changes = await Promise.all([
    rider("action", { id: cancelled.id, action: "cancel" }, null),
    rider("action", { id: cancelled.id, action: "cancel" }, null),
  ]);
  assert.deepEqual(changes.sort(), [200, 409]);
  const [cancelledRow] = await rider("requests");
  assert.deepEqual(cancelledRow.events.map(e => e.status), ["REQUESTED","CANCELLED"]);
  const declined = await rider("requests", input, 201);
  await rider("action", { id: declined.id, action: "decline", mechanicId });
  const rejected = await rider("requests", input, 201);
  await rider("action", {
    id: rejected.id,
    action: "quote",
    mechanicId,
    quotePaise: 20000,
    eta: 20,
  });
  await rider("action", { id: rejected.id, action: "reject" });
  assert.equal((await rider("requests")).length, 4);
  await rider("session", { fresh: true });
  assert.deepEqual(await rider("requests"), []);
});
