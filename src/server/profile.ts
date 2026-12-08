import type { UserProfile } from "@/data/orders";
import { validateProfile } from "@/utils/profile";
import { assertValid, HttpError } from "./http";
import type { Row, Sql } from "./sql";

function toProfile(row: Row): UserProfile {
  return { name: String(row.name), email: String(row.email) };
}

export function profileFrom(body: Record<string, unknown>): UserProfile {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  assertValid(validateProfile({ name, email }));
  return { name, email };
}

export async function getProfile(sql: Sql, userId: string): Promise<UserProfile> {
  const [row] = (await sql`SELECT name, email FROM users WHERE id = ${userId}`) as Row[];
  if (!row) {
    throw new HttpError(404, "Your account could not be found.");
  }
  return toProfile(row);
}

export async function saveProfile(sql: Sql, userId: string, profile: UserProfile): Promise<UserProfile> {
  const [saved] = (await sql`
    INSERT INTO users (id, name, email)
    VALUES (${userId}, ${profile.name}, ${profile.email})
    ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, email = EXCLUDED.email, updated_at = now()
    RETURNING name, email
  `) as Row[];
  return toProfile(saved);
}
