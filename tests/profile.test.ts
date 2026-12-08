import test from "node:test";
import assert from "node:assert/strict";
import { validateProfile } from "../src/utils/profile.ts";

test("validateProfile rejects invalid input and accepts a valid profile", () => {
  const invalid = validateProfile({ name: "A", email: "bad-email" });
  const valid = validateProfile({ name: "Tasneem Ali", email: "tasneem@example.com" });

  assert.equal(invalid.name, "Name must be at least 2 characters");
  assert.equal(invalid.email, "Enter a valid email address");
  assert.deepEqual(valid, {});
});
