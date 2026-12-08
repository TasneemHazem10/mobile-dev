import { SEED_ORDERS } from "@/data/orders";
import type { Sql } from "./sql";

export async function seedOrders(sql: Sql, userId: string) {
  await sql`
    INSERT INTO orders (user_id, id, status, items, total, address, payment_method, created_at)
    SELECT ${userId}, o.id, o.status, o.items, o.total, o.address, o."paymentMethod", o."createdAt"
    FROM jsonb_to_recordset(${JSON.stringify(SEED_ORDERS)}::jsonb)
      AS o(id text, status text, items jsonb, total text, address text, "paymentMethod" text, "createdAt" timestamptz)
    ON CONFLICT (user_id, id) DO NOTHING
  `;
}
