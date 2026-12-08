import { getDb } from "@/server/db";
import { readJson, route, userIdFrom } from "@/server/http";
import { profileFrom, saveProfile } from "@/server/profile";

export const PUT = route(async (request) => {
  const body = await readJson(request);
  const userId = userIdFrom(body.userId);
  const profile = profileFrom(body);

  const sql = await getDb();
  return Response.json({ profile: await saveProfile(sql, userId, profile) });
});
