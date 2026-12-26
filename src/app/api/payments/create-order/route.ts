import { NextResponse } from "next/server";
import { execute, queryOne } from "@/lib/db";
import { createRazorpayOrder, getRazorpayKeyId } from "@/lib/razorpay";

export async function POST(req: Request) {
  try {
    const { registrationCode } = (await req.json()) as { registrationCode?: string };
    if (!registrationCode) {
      return NextResponse.json({ error: "registrationCode is required" }, { status: 400 });
    }

    const reg = await queryOne<{
      id: number;
      registration_code: string;
      status: string;
      fee_inr: number;
      category_name: string;
      full_name: string;
      email: string;
      mobile: string;
    }>(
      `
        SELECT r.id, r.registration_code, r.status, c.fee_inr, c.name AS category_name,
               p.full_name, p.email, p.mobile
        FROM registrations r
        JOIN race_categories c ON c.id = r.category_id
        JOIN participants p ON p.id = r.participant_id
        WHERE r.registration_code = ?
      `,
      [registrationCode]
    );

    if (!reg) {
      return NextResponse.json({ error: "Registration not found" }, { status: 404 });
    }

    if (reg.status === "confirmed" || reg.status === "verified") {
      return NextResponse.json(
        { error: "This registration has already been paid and confirmed." },
        { status: 409 }
      );
    }

    const existingPaid = await queryOne(
      "SELECT id FROM payments WHERE registration_id = ? AND status = 'paid'",
      [reg.id]
    );
    if (existingPaid) {
      return NextResponse.json(
        { error: "Payment already completed for this registration." },
        { status: 409 }
      );
    }

    const order = await createRazorpayOrder({
      amountInr: reg.fee_inr,
      receipt: reg.registration_code,
      notes: {
        registration_code: reg.registration_code,
        category: reg.category_name,
      },
    });

    await execute(
      `
      INSERT INTO payments (
        registration_id, gateway, gateway_order_id, amount_inr, currency, status
      ) VALUES (?, ?, ?, ?, 'INR', 'created')
    `,
      [reg.id, order.gateway, order.orderId, reg.fee_inr]
    );

    return NextResponse.json({
      gateway: order.gateway,
      orderId: order.orderId,
      amountPaise: order.amountPaise,
      amountInr: reg.fee_inr,
      currency: order.currency,
      keyId: getRazorpayKeyId(),
      testToken: order.testToken,
      prefill: {
        name: reg.full_name,
        email: reg.email,
        contact: reg.mobile,
      },
    });
  } catch (err) {
    console.error("Create order error:", err);
    return NextResponse.json({ error: "Failed to create payment order" }, { status: 500 });
  }
}
