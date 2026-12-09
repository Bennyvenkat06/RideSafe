import test from "node:test";
import assert from "node:assert/strict";
import { transitions, flow, terminal } from "../lib/domain.ts";
test("each forward step has exactly one permitted role", () => {
  const roles = ["mechanic", "rider", "mechanic", "mechanic", "mechanic"];
  flow.slice(1).forEach((to, i) => {
    const choices = Object.values(transitions).filter(
      (r) => r.from.includes(flow[i]) && r.to === to,
    );
    assert.equal(choices.length, 1);
    assert.equal(choices[0].role, roles[i]);
  });
});
test("terminal outcomes cannot be reopened and cancellation stops at departure", () => {
  for (const s of ["COMPLETED", "CANCELLED", "DECLINED"]) {
    assert.ok(terminal(s));
    assert.ok(
      Object.values(transitions).every((rule) => !rule.from.includes(s)),
    );
  }
  assert.deepEqual(transitions.cancel.from, [
    "REQUESTED",
    "QUOTED",
    "APPROVED",
  ]);
});
test("non-terminal statuses always have at least one valid transition", () => {
  for (const s of flow) {
    if (terminal(s)) continue;
    assert.ok(
      Object.values(transitions).some((rule) => rule.from.includes(s)),
      s + " should have outgoing transition",
    );
  }
});
