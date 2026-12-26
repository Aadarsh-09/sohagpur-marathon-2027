import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { execute, queryOne } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { registrationCode, utrNumber } = (await req.json()) as {
      registrationCode?: string;
      utrNumber?: string;
    };

    const cleanCode = (registrationCode || "").trim().toUpperCase();
    const cleanUtr = (utrNumber || "").trim().toUpperCase() || null;

    if (!cleanCode) {
      return NextResponse.json({ error: "Registration code is required." }, { status: 400 });
    }

    const reg = await queryOne<{
      id: number;
      registration_code: string;
      status: string;
      fee_inr: number;
    }>(
      `
        SELECT r.id, r.registration_code, r.status, c.fee_inr
        FROM registrations r
        JOIN race_categories c ON c.id = r.category_id
        WHERE r.registration_code = ?
      `,
      [cleanCode]
    );

    if (!reg) {
      return NextResponse.json({ error: "Registration not found." }, { status: 404 });
    }
    if (reg.status === "confirmed" || reg.status === "verified") {
      return NextResponse.json(
        { error: "This registration is already confirmed and paid." },
        { status: 409 }
      );
    }

    const orderId = `qr_${crypto.randomBytes(6).toString("hex")}`;

    await execute(
      `
      INSERT INTO payments (
        registration_id, gateway, gateway_order_id, gateway_payment_id,
        method, amount_inr, currency, status, verified_at
      ) VALUES (?, 'upi_qr', ?, ?, 'UPI QR (Self-Confirmed)', ?, 'INR', 'paid', datetime('now'))
    `,
      [reg.id, orderId, cleanUtr, reg.fee_inr]
    );

    await execute(
      "UPDATE registrations SET status = 'confirmed', updated_at = datetime('now') WHERE id = ?",
      [reg.id]
    );

    return NextResponse.json({
      ok: true,
      registrationCode: reg.registration_code,
      status: "confirmed",
    });
  } catch (err) {
    console.error("UPI QR submit error:", err);
    return NextResponse.json({ error: "Failed to record payment submission." }, { status: 500 });
  }
}
