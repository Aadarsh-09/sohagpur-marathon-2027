import { NextResponse } from "next/server";
import { execute } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { orderId, reason } = (await req.json()) as {
      orderId?: string;
      reason?: string;
    };
    if (!orderId) {
      return NextResponse.json({ error: "orderId is required" }, { status: 400 });
    }
    await execute(
      `
      UPDATE payments SET
        status = 'failed',
        failure_reason = ?
      WHERE gateway_order_id = ? AND status != 'paid'
    `,
      [reason || "Payment cancelled or failed at gateway", orderId]
    );

    return NextResponse.json({ recorded: true });
  } catch {
    return NextResponse.json({ error: "Failed to record payment failure" }, { status: 500 });
  }
}
