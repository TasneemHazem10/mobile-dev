import type { UserProfile } from "@/data/orders";
import { request } from "./api";

export const profileApi = {
  async save(userId: string, profile: UserProfile) {
    const { profile: saved } = await request<{ profile: UserProfile }>("/api/profile", {
      method: "PUT",
      body: { userId, ...profile },
    });
    return saved;
  },
};
