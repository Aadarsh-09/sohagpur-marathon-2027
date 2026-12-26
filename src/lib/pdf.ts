import { jsPDF } from "jspdf";

export interface ConfirmationPdfData {
  eventName: string;
  tagline: string;
  eventDate: string;
  eventTime: string;
  venue: string;
  registrationCode: string;
  fullName: string;
  email: string;
  mobile: string;
  categoryName: string;
  bloodGroup?: string | null;
  tshirtSize?: string;
  registrationType?: string;
  groupName?: string | null;
  status: string;
  bibNumber?: string | null;
  amountInr: number;
  transactionId?: string | null;
  paymentStatus?: string | null;
  gateway?: string | null;
}

export function downloadConfirmationPdf(data: ConfirmationPdfData) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();

  // Header bar
  doc.setFillColor(10, 10, 11);
  doc.rect(0, 0, pageW, 110, "F");

  doc.setFillColor(255, 77, 0);
  doc.rect(0, 104, pageW, 6, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text(data.eventName, 40, 48);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(255, 140, 80);
  doc.text(data.tagline.toUpperCase(), 40, 68);

  doc.setTextColor(210, 210, 210);
  doc.setFontSize(10);
  doc.text("OFFICIAL REGISTRATION CONFIRMATION", 40, 88);

  // Registration ID & BIB Highlight Box
  doc.setFillColor(246, 246, 244);
  doc.roundedRect(40, 130, pageW - 80, 74, 6, 6, "F");

  doc.setTextColor(100, 100, 105);
  doc.setFontSize(9);
  doc.text("REGISTRATION ID", 58, 154);
  doc.text("BIB NUMBER", 260, 154);
  doc.text("PAYMENT STATUS", 410, 154);

  doc.setTextColor(10, 10, 11);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(data.registrationCode, 58, 180);
  doc.text(data.bibNumber || "TBA (Assigned Pre-Expo)", 260, 180);

  doc.setTextColor(data.paymentStatus === "paid" ? 22 : 200, data.paymentStatus === "paid" ? 163 : 60, 74);
  doc.text(
    (data.paymentStatus || data.status).replaceAll("_", " ").toUpperCase(),
    410,
    180
  );

  // Details Table
  let y = 236;
  const row = (label: string, value: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(110, 110, 115);
    doc.text(label, 40, y);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(15, 15, 18);
    doc.text(value, 200, y);

    doc.setDrawColor(232, 232, 232);
    doc.line(40, y + 10, pageW - 40, y + 10);
    y += 28;
  };

  row("Participant Name", data.fullName);
  row("Email Address", data.email);
  row("Mobile Number", data.mobile);
  row("Race Category", data.categoryName);
  row("Blood Group", data.bloodGroup || "N/A");
  row("Event Date & Time", `${data.eventDate} • ${data.eventTime}`);
  row("Venue", data.venue);
  row("Registration Fee", `INR ${data.amountInr.toLocaleString("en-IN")}`);
  row("Transaction ID", data.transactionId || "Pending");
  row("Payment Gateway", data.gateway === "test_mode" ? "Razorpay (Test Mode)" : "Razorpay");

  // Footer note
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 105);
  doc.text(
    "Please download this PDF and bring a printed copy along with your Aadhaar Card on race day (6:00 AM) at the venue.",
    40,
    y,
    { maxWidth: pageW - 80 }
  );

  doc.save(`Marathon-Confirmation-${data.registrationCode}.pdf`);
}
