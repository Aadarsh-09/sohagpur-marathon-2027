import { NextResponse } from "next/server";
import { execute, queryAll } from "@/lib/db";
import { generateNumericOtp, hashOtp } from "@/lib/auth";
import nodemailer from "nodemailer";
import { isEmailConfigured } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const { identifier } = (await req.json()) as { identifier?: string };
    const clean = (identifier || "").trim().toLowerCase();
    if (!clean) {
      return NextResponse.json(
        { error: "Enter your registered email or mobile number" },
        { status: 400 }
      );
    }

    const matches = await queryAll<{ id: number; email: string; mobile: string }>(
      "SELECT id, email, mobile FROM participants WHERE lower(email) = ? OR mobile = ?",
      [clean, clean]
    );

    if (matches.length === 0) {
      return NextResponse.json(
        { error: "No participant registration found for this email or mobile number." },
        { status: 404 }
      );
    }

    const otp = generateNumericOtp();
    const codeHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    await execute(
      "INSERT INTO otp_tokens (identifier, code_hash, expires_at) VALUES (?, ?, ?)",
      [clean, codeHash, expiresAt]
    );

    let deliveryMode: "email" | "demo" = "demo";
    if (isEmailConfigured() && clean.includes("@")) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT || 587) === 465,
          auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        });
        await transporter.sendMail({
          from: process.env.SMTP_FROM || process.env.SMTP_USER,
          to: clean,
          subject: "Your Marathon Participant Dashboard OTP",
          text: `Your one-time login code is ${otp}. It expires in 10 minutes.`,
        });
        deliveryMode = "email";
      } catch {
        deliveryMode = "demo";
      }
    }

    const allowDemoOtp = process.env.AUTH_DEMO_OTP !== "false" && deliveryMode === "demo";

    return NextResponse.json({
      ok: true,
      deliveryMode,
      ...(allowDemoOtp ? { demoOtp: otp } : {}),
      message:
        deliveryMode === "email"
          ? "A 6-digit OTP has been sent to your registered email."
          : "SMS/Email delivery is not configured in this environment. Use the local test OTP shown below.",
    });
  } catch (err) {
    console.error("OTP request error:", err);
    return NextResponse.json({ error: "Failed to generate OTP" }, { status: 500 });
  }
}
