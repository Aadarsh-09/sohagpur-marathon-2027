import { NextResponse } from "next/server";
import { queryOne } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;

  const row = await queryOne(
    `
      SELECT
        r.registration_code,
        r.tshirt_size,
        r.registration_type,
        r.group_name,
        r.status,
        r.bib_number,
        r.amount_inr,
        r.email_status,
        r.created_at,
        p.full_name,
        p.email,
        p.mobile,
        p.blood_group,
        c.name AS category_name,
        c.distance_km,
        c.start_time,
        pay.gateway_payment_id AS transaction_id,
        pay.gateway_order_id AS order_id,
        pay.status AS payment_status,
        pay.gateway AS gateway,
        pay.method AS payment_method,
        pay.verified_at AS payment_verified_at
      FROM registrations r
      JOIN participants p ON p.id = r.participant_id
      JOIN race_categories c ON c.id = r.category_id
      LEFT JOIN payments pay ON pay.id = (
        SELECT id FROM payments WHERE registration_id = r.id ORDER BY id DESC LIMIT 1
      )
      WHERE r.registration_code = ?
    `,
    [code]
  );

  if (!row) {
    return NextResponse.json({ error: "Registration not found" }, { status: 404 });
  }

  const event = await queryOne("SELECT * FROM event_settings WHERE id = 1");
  return NextResponse.json({ registration: row, event });
}
