import { NextResponse } from "next/server";
import { execute } from "@/lib/db";
import { contactSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form input" },
        { status: 400 }
      );
    }

    const { name, email, subject, message } = parsed.data;
    await execute(
      "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
      [name, email, subject, message]
    );

    return NextResponse.json({
      ok: true,
      message: "Your message has been received by our organizing team.",
    });
  } catch {
    return NextResponse.json({ error: "Failed to submit contact message" }, { status: 500 });
  }
}
