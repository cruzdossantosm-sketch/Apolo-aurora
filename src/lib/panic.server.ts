import { z } from "zod";
import { getSql } from "@/lib/db";

const DEVICE = z.string().regex(/^[a-zA-Z0-9-]{8,64}$/);
const HOURS = 12;

const sendSchema = z.object({
  op: z.literal("send"),
  fromId: DEVICE,
  targets: z.array(DEVICE).min(1).max(3),
  lat: z.number().finite().gte(-90).lte(90),
  lng: z.number().finite().gte(-180).lte(180),
  accuracy: z.number().finite().nonnegative().max(100_000).default(0),
});

const pullSchema = z.object({
  op: z.literal("pull"),
  deviceId: DEVICE,
});

const ackSchema = z.object({
  op: z.literal("ack"),
  deviceId: DEVICE,
  ids: z.array(z.string().regex(/^[a-zA-Z0-9-]{8,64}$/)).max(8),
});

const bodySchema = z.discriminatedUnion("op", [sendSchema, pullSchema, ackSchema]);

export type PanicAlert = {
  id: string;
  fromId: string;
  lat: number;
  lng: number;
  accuracy: number;
  at: number;
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

async function expire(): Promise<void> {
  const sql = await getSql();
  await sql.query(`DELETE FROM panic_alerts WHERE created_at < now() - make_interval(hours => $1)`, [
    HOURS,
  ]);
}

export async function handlePanic(request: Request): Promise<Response> {
  if (request.method !== "POST") return json({ error: "method not allowed" }, 405);
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return json({ error: "invalid JSON" }, 400);
  }
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) return json({ error: "invalid request" }, 400);
  const msg = parsed.data;

  try {
    await expire();
    const sql = await getSql();

    if (msg.op === "send") {
      const targets = [...new Set(msg.targets)].slice(0, 3);
      for (const target of targets) {
        await sql.query(
          `INSERT INTO panic_alerts (id, target_id, from_id, lat, lng, accuracy)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [crypto.randomUUID(), target, msg.fromId, msg.lat, msg.lng, msg.accuracy],
        );
      }
      return json({ sent: targets.length });
    }

    if (msg.op === "pull") {
      const rows = await sql.query<{
        id: string;
        from_id: string;
        lat: number;
        lng: number;
        accuracy: number;
        at: number | string;
      }>(
        `SELECT id, from_id, lat, lng, accuracy,
                (extract(epoch FROM created_at) * 1000) AS at
         FROM panic_alerts
         WHERE target_id = $1
         ORDER BY created_at DESC
         LIMIT 5`,
        [msg.deviceId],
      );
      const alerts: PanicAlert[] = rows.map((row) => ({
        id: row.id,
        fromId: row.from_id,
        lat: Number(row.lat),
        lng: Number(row.lng),
        accuracy: Number(row.accuracy) || 0,
        at: Number(row.at) || Date.now(),
      }));
      return json({ alerts });
    }

    if (msg.ids.length === 0) return json({ ok: true });
    const placeholders = msg.ids.map((_, i) => `$${i + 2}`).join(", ");
    await sql.query(
      `DELETE FROM panic_alerts WHERE target_id = $1 AND id IN (${placeholders})`,
      [msg.deviceId, ...msg.ids],
    );
    return json({ ok: true });
  } catch (error) {
    console.error("[panic] failed");
    console.error(error instanceof Error ? error.message : "unknown");
    return json({ error: "panic failed" }, 500);
  }
}
