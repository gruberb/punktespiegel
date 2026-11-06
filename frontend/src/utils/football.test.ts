import assert from "node:assert/strict";
import test from "node:test";
import { teamResult } from "./football.ts";

test("away loss reads from the visiting team's side", () => {
  assert.deepEqual(teamResult(3, 0, "Away"), { score: "0:3", outcome: "N" });
});

test("home win keeps home goals first", () => {
  assert.deepEqual(teamResult(2, 0, "Home"), { score: "2:0", outcome: "S" });
});

test("draw and open matches", () => {
  assert.deepEqual(teamResult(1, 1, "Away"), { score: "1:1", outcome: "U" });
  assert.equal(teamResult(null, null, "Home"), null);
  assert.equal(teamResult(2, null, "Home"), null);
});
