import test from "node:test";
import assert from "node:assert/strict";
import { validateProfile } from "../src/utils/profile.ts";

test("validateProfile rejects invalid input", () => {
  const invalid = validateProfile({ name: "A", email: "bad-email" });

  assert.equal(invalid.name, "Name must be at least 2 characters");
  assert.equal(invalid.email, "Enter a valid email address");
});
