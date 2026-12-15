import assert from "node:assert/strict";
import test from "node:test";
import {
  assertWorkspaceActor,
  workspaceActor,
} from "../src/lib/workspace-actor";

test("stale workspace rejects a different operator or changed role", () => {
  const user = { id: "cashier-a", role: "CASHIER" } as const;
  const rendered = workspaceActor(user);
  assertWorkspaceActor(rendered, user);
  assertWorkspaceActor(null, user);
  assert.throws(
    () => assertWorkspaceActor(rendered, { ...user, id: "cashier-b" }),
    { status: 401 },
  );
  assert.throws(
    () => assertWorkspaceActor(rendered, { ...user, role: "OWNER" }),
    { status: 401 },
  );
  assert.throws(() => assertWorkspaceActor("", user), { status: 401 });
});
