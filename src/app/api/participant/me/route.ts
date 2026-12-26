import { NextResponse } from "next/server";
import { getParticipantSession } from "@/lib/auth";
import { execute, queryAll, queryOne } from "@/lib/db";
import { participantUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getParticipantSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const placeholders = session.participantIds.map(() => "?").join(",");
  if (!placeholders) {
    return NextResponse.json({ registrations: [], announcements: [], event: null });
  }

  const registrations = await queryAll(
    `
      SELECT
        r.id, r.registration_code, r.tshirt_size, r.registration_type, r.group_name,
        r.status, r.bib_number, r.amount_inr, r.email_status, r.created_at,
        p.id AS participant_id, p.full_name, p.dob, p.gender, p.mobile, p.email,
        p.aadhaar_number, p.blood_group,
        p.address, p.city, p.state, p.pin_code,
        p.emergency_contact_name, p.emergency_contact_relation, p.emergency_contact_phone,
        c.name AS category_name, c.distance_km, c.start_time,
        pay.gateway_payment_id AS transaction_id, pay.status AS payment_status,
        pay.gateway, pay.method AS payment_method
      FROM registrations r
      JOIN participants p ON p.id = r.participant_id
      JOIN race_categories c ON c.id = r.category_id
      LEFT JOIN payments pay ON pay.id = (
        SELECT id FROM payments WHERE registration_id = r.id ORDER BY id DESC LIMIT 1
      )
      WHERE r.participant_id IN (${placeholders})
      ORDER BY r.id DESC
    `,
    session.participantIds
  );

  const event = await queryOne("SELECT * FROM event_settings WHERE id = 1");
  const announcements = await queryAll(
    "SELECT id, title, body, priority, created_at FROM announcements WHERE published = 1 ORDER BY id DESC"
  );

  return NextResponse.json({ registrations, event, announcements });
}

export async function PATCH(req: Request) {
  const session = await getParticipantSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = participantUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update input" },
        { status: 400 }
      );
    }

    const d = parsed.data;

    const reg = await queryOne<{ id: number; participant_id: number }>(
      "SELECT id, participant_id FROM registrations WHERE registration_code = ?",
      [d.registrationCode]
    );

    if (!reg || !session.participantIds.includes(Number(reg.participant_id))) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await execute(
      `
      UPDATE participants SET
        address = ?, city = ?, state = ?, pin_code = ?,
        emergency_contact_name = ?, emergency_contact_relation = ?, emergency_contact_phone = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `,
      [
        d.address,
        d.city,
        d.state,
        d.pinCode,
        d.emergencyContactName,
        d.emergencyContactRelation,
        d.emergencyContactPhone,
        reg.participant_id,
      ]
    );

    await execute("UPDATE registrations SET updated_at = datetime('now') WHERE id = ?", [reg.id]);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update details" }, { status: 500 });
  }
}
