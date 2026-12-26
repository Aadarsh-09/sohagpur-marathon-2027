import { NextResponse } from "next/server";
import { execute, queryAll, queryOne } from "@/lib/db";
import { hashOtp, PARTICIPANT_COOKIE, signToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { identifier, otp } = (await req.json()) as {
      identifier?: string;
      otp?: string;
    };

    const clean = (identifier || "").trim().toLowerCase();
    const code = (otp || "").trim();

    if (!clean || !/^\d{6}$/.test(code)) {
      return NextResponse.json(
        { error: "Valid identifier and 6-digit OTP are required" },
        { status: 400 }
      );
    }

    const tokenRow = await queryOne<{
      id: number;
      code_hash: string;
      expires_at: string;
      attempts: number;
    }>(
      `
        SELECT * FROM otp_tokens
        WHERE identifier = ? AND used = 0
        ORDER BY id DESC LIMIT 1
      `,
      [clean]
    );

    if (!tokenRow) {
      return NextResponse.json(
        { error: "No active OTP found. Please request a new one." },
        { status: 400 }
      );
    }

    if (tokenRow.attempts >= 5) {
      return NextResponse.json(
        { error: "Too many failed attempts. Request a new OTP." },
        { status: 429 }
      );
    }

    if (new Date(tokenRow.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    if (hashOtp(code) !== tokenRow.code_hash) {
      await execute("UPDATE otp_tokens SET attempts = attempts + 1 WHERE id = ?", [tokenRow.id]);
      return NextResponse.json({ error: "Invalid OTP code." }, { status: 401 });
    }

    await execute("UPDATE otp_tokens SET used = 1 WHERE id = ?", [tokenRow.id]);

    const participants = await queryAll<{ id: number }>(
      "SELECT id FROM participants WHERE lower(email) = ? OR mobile = ?",
      [clean, clean]
    );

    const jwt = await signToken({
      type: "participant",
      identifier: clean,
      participantIds: participants.map((p) => Number(p.id)),
    });

    const res = NextResponse.json({ ok: true });
    res.cookies.set(PARTICIPANT_COOKIE, jwt, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("OTP verify error:", err);
    return NextResponse.json({ error: "OTP verification failed" }, { status: 500 });
  }
}
