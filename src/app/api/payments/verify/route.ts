import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { execute, queryOne } from "@/lib/db";
import { verifyRazorpaySignature, verifyTestModePayment } from "@/lib/razorpay";
import { sendRegistrationConfirmationEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      registrationCode?: string;
      orderId?: string;
      paymentId?: string;
      signature?: string;
      testToken?: string;
      method?: string;
    };

    if (!body.registrationCode || !body.orderId) {
      return NextResponse.json({ error: "Missing payment verification fields" }, { status: 400 });
    }

    const payment = await queryOne<{
      id: number;
      reg_id: number;
      registration_code: string;
      reg_status: string;
      gateway: "razorpay" | "test_mode";
      amount_inr: number;
      status: string;
      full_name: string;
      email: string;
      category_name: string;
    }>(
      `
        SELECT pay.*, r.id AS reg_id, r.registration_code, r.status AS reg_status,
               p.full_name, p.email, c.name AS category_name
        FROM payments pay
        JOIN registrations r ON r.id = pay.registration_id
        JOIN participants p ON p.id = r.participant_id
        JOIN race_categories c ON c.id = r.category_id
        WHERE pay.gateway_order_id = ? AND r.registration_code = ?
      `,
      [body.orderId, body.registrationCode]
    );

    if (!payment) {
      return NextResponse.json({ error: "Payment order not found" }, { status: 404 });
    }

    if (payment.status === "paid" || payment.reg_status === "confirmed") {
      return NextResponse.json({
        verified: true,
        alreadyProcessed: true,
        registrationCode: payment.registration_code,
      });
    }

    let isValid = false;
    let finalPaymentId = body.paymentId || "";

    if (payment.gateway === "razorpay") {
      if (!body.paymentId || !body.signature) {
        return NextResponse.json(
          { error: "Missing Razorpay payment ID or signature" },
          { status: 400 }
        );
      }
      isValid = verifyRazorpaySignature({
        orderId: body.orderId,
        paymentId: body.paymentId,
        signature: body.signature,
      });
    } else if (payment.gateway === "test_mode") {
      if (!body.testToken) {
        return NextResponse.json({ error: "Missing test verification token" }, { status: 400 });
      }
      isValid = verifyTestModePayment({
        orderId: body.orderId,
        amountPaise: payment.amount_inr * 100,
        receipt: payment.registration_code,
        testToken: body.testToken,
      });
      if (isValid && !finalPaymentId) {
        finalPaymentId = `pay_test_${crypto.randomBytes(6).toString("hex")}`;
      }
    }

    if (!isValid) {
      await execute(
        "UPDATE payments SET status = 'failed', failure_reason = 'Signature verification failed' WHERE id = ?",
        [payment.id]
      );
      return NextResponse.json(
        { error: "Server-side payment signature verification failed." },
        { status: 400 }
      );
    }

    await execute(
      `
      UPDATE payments SET
        gateway_payment_id = ?,
        gateway_signature = ?,
        method = ?,
        status = 'paid',
        verified_at = datetime('now')
      WHERE id = ?
    `,
      [
        finalPaymentId,
        body.signature || "test_hmac_verified",
        body.method || (payment.gateway === "test_mode" ? "UPI (Test Mode)" : "Razorpay"),
        payment.id,
      ]
    );

    const event = (await queryOne<{ event_name: string; event_date: string; venue: string }>(
      "SELECT event_name, event_date, venue FROM event_settings WHERE id = 1"
    ))!;

    const emailResult = await sendRegistrationConfirmationEmail({
      to: payment.email,
      participantName: payment.full_name,
      registrationCode: payment.registration_code,
      categoryName: payment.category_name,
      amountInr: payment.amount_inr,
      eventName: event.event_name,
      eventDate: event.event_date,
      venue: event.venue,
      transactionId: finalPaymentId,
    });

    await execute(
      `
      UPDATE registrations SET
        status = 'confirmed',
        email_status = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `,
      [emailResult.status, payment.reg_id]
    );

    return NextResponse.json({
      verified: true,
      registrationCode: payment.registration_code,
      transactionId: finalPaymentId,
      emailStatus: emailResult.status,
    });
  } catch (err) {
    console.error("Verify payment error:", err);
    return NextResponse.json({ error: "Payment verification failed" }, { status: 500 });
  }
}
