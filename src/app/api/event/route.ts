import { NextResponse } from "next/server";
import { queryAll, queryOne } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const event = await queryOne("SELECT * FROM event_settings WHERE id = 1");

    const categories = await queryAll(
      `
        SELECT
          c.*,
          COALESCE((
            SELECT COUNT(*) FROM registrations r
            WHERE r.category_id = c.id AND r.status IN ('confirmed', 'verified')
          ), 0) AS registered_count
        FROM race_categories c
        ORDER BY c.sort_order ASC, c.id ASC
      `
    );

    const announcements = await queryAll(
      "SELECT id, title, body, priority, created_at FROM announcements WHERE published = 1 ORDER BY id DESC LIMIT 10"
    );

    return NextResponse.json({ event, categories, announcements });
  } catch (err) {
    console.error("/api/event error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Database error" },
      { status: 500 }
    );
  }
}
