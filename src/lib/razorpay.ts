import crypto from "node:crypto";

const TEST_SIGNING_SECRET =
  process.env.AUTH_SECRET || "dev-marathon-test-payment-secret";

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
}

export function getRazorpayKeyId(): string | null {
  return process.env.RAZORPAY_KEY_ID || null;
}

export async function createRazorpayOrder(params: {
  amountInr: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<{
  gateway: "razorpay" | "test_mode";
  orderId: string;
  amountPaise: number;
  currency: "INR";
  testToken?: string;
}> {
  const amountPaise = Math.round(params.amountInr * 100);

  if (isRazorpayConfigured()) {
    const keyId = process.env.RAZORPAY_KEY_ID!;
    const keySecret = process.env.RAZORPAY_KEY_SECRET!;
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: params.receipt,
        notes: params.notes ?? {},
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Razorpay order creation failed: ${errText}`);
    }

    const order = (await res.json()) as { id: string; amount: number; currency: "INR" };
    return {
      gateway: "razorpay",
      orderId: order.id,
      amountPaise: order.amount,
      currency: order.currency,
    };
  }

  // Clearly marked TEST MODE when Razorpay credentials are unavailable.
  // Still issues a server-signed HMAC token so frontend cannot forge payment success.
  const orderId = `order_test_${crypto.randomBytes(8).toString("hex")}`;
  const testToken = crypto
    .createHmac("sha256", TEST_SIGNING_SECRET)
    .update(`${orderId}:${amountPaise}:${params.receipt}`)
    .digest("hex");

  return {
    gateway: "test_mode",
    orderId,
    amountPaise,
    currency: "INR",
    testToken,
  };
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keySecret) return false;
  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "hex");
  const actualBuf = Buffer.from(params.signature, "hex");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyTestModePayment(params: {
  orderId: string;
  amountPaise: number;
  receipt: string;
  testToken: string;
}): boolean {
  const expected = crypto
    .createHmac("sha256", TEST_SIGNING_SECRET)
    .update(`${params.orderId}:${params.amountPaise}:${params.receipt}`)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "hex");
  const actualBuf = Buffer.from(params.testToken, "hex");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}
