import nodemailer from "nodemailer";

export function isEmailConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendRegistrationConfirmationEmail(params: {
  to: string;
  participantName: string;
  registrationCode: string;
  categoryName: string;
  amountInr: number;
  eventName: string;
  eventDate: string;
  venue: string;
  transactionId: string;
}): Promise<{ sent: boolean; status: "sent" | "not_configured" | "failed"; error?: string }> {
  if (!isEmailConfigured()) {
    return { sent: false, status: "not_configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: params.to,
      subject: `Registration Confirmed: ${params.registrationCode} — ${params.eventName}`,
      text: [
        `Hello ${params.participantName},`,
        ``,
        `Your registration for ${params.eventName} is confirmed!`,
        `Registration ID: ${params.registrationCode}`,
        `Race Category: ${params.categoryName}`,
        `Amount Paid: INR ${params.amountInr}`,
        `Transaction ID: ${params.transactionId}`,
        `Event Date: ${params.eventDate}`,
        `Venue: ${params.venue}`,
        ``,
        `You can log in to the Participant Dashboard anytime to view your BIB status and download your PDF confirmation.`,
      ].join("\n"),
    });

    return { sent: true, status: "sent" };
  } catch (err) {
    return {
      sent: false,
      status: "failed",
      error: err instanceof Error ? err.message : "Email send error",
    };
  }
}
