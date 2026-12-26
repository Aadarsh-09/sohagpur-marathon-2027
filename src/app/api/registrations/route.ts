import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { execute, queryOne } from "@/lib/db";
import { registrationSchema } from "@/lib/validation";

function generateRegistrationCode(): string {
  return `MR27-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = registrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Validation failed",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const event = await queryOne<{ registration_deadline: string }>(
      "SELECT registration_deadline FROM event_settings WHERE id = 1"
    );

    if (event) {
      const deadline = new Date(`${event.registration_deadline}T23:59:59+05:30`);
      if (Date.now() > deadline.getTime()) {
        return NextResponse.json(
          { error: "Online registration deadline has passed." },
          { status: 400 }
        );
      }
    }

    const category = await queryOne<{
      id: number;
      name: string;
      fee_inr: number;
      max_slots: number;
    }>("SELECT * FROM race_categories WHERE id = ? AND is_active = 1", [data.categoryId]);

    if (!category) {
      return NextResponse.json({ error: "Selected race category is unavailable." }, { status: 404 });
    }

    const existingReg = await queryOne<{
      id: number;
      registration_code: string;
      status: string;
      participant_id: number;
    }>(
      `
        SELECT r.id, r.registration_code, r.status, r.participant_id
        FROM registrations r
        JOIN participants p ON p.id = r.participant_id
        WHERE r.category_id = ? AND (p.email = ? OR p.mobile = ?)
        ORDER BY r.id DESC LIMIT 1
      `,
      [category.id, data.email, data.mobile]
    );

    if (existingReg && (existingReg.status === "confirmed" || existingReg.status === "verified")) {
      return NextResponse.json(
        {
          error: `A confirmed registration (${existingReg.registration_code}) already exists for this email or mobile in ${category.name}.`,
        },
        { status: 409 }
      );
    }

    if (existingReg && existingReg.status === "pending_payment") {
      await execute(
        `
        UPDATE participants SET
          full_name = ?, dob = ?, gender = ?, mobile = ?, email = ?,
          aadhaar_number = ?, blood_group = ?,
          address = ?, city = ?, state = ?, pin_code = ?,
          emergency_contact_name = ?, emergency_contact_relation = ?, emergency_contact_phone = ?,
          updated_at = datetime('now')
        WHERE id = ?
      `,
        [
          data.fullName,
          data.dob,
          data.gender,
          data.mobile,
          data.email,
          data.aadhaarNumber,
          data.bloodGroup,
          data.address,
          data.city,
          data.state,
          data.pinCode,
          data.emergencyContactName,
          data.emergencyContactRelation,
          data.emergencyContactPhone,
          existingReg.participant_id,
        ]
      );

      await execute(
        `
        UPDATE registrations SET
          medical_conditions = ?, allergies = ?,
          fitness_declared = 1, terms_accepted = 1,
          amount_inr = ?, updated_at = datetime('now')
        WHERE id = ?
      `,
        [
          data.medicalConditions || null,
          data.allergies || null,
          category.fee_inr,
          existingReg.id,
        ]
      );

      return NextResponse.json({
        registrationId: existingReg.id,
        registrationCode: existingReg.registration_code,
        amountInr: category.fee_inr,
        categoryName: category.name,
      });
    }

    const participantResult = await execute(
      `
        INSERT INTO participants (
          full_name, dob, gender, mobile, email, aadhaar_number, blood_group,
          address, city, state, pin_code,
          emergency_contact_name, emergency_contact_relation, emergency_contact_phone
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        data.fullName,
        data.dob,
        data.gender,
        data.mobile,
        data.email,
        data.aadhaarNumber,
        data.bloodGroup,
        data.address,
        data.city,
        data.state,
        data.pinCode,
        data.emergencyContactName,
        data.emergencyContactRelation,
        data.emergencyContactPhone,
      ]
    );

    const participantId = participantResult.lastInsertRowid;
    const registrationCode = generateRegistrationCode();

    const regResult = await execute(
      `
        INSERT INTO registrations (
          registration_code, participant_id, category_id, tshirt_size,
          registration_type, group_name, medical_conditions, allergies,
          fitness_declared, terms_accepted, photo_consent, status, amount_inr
        ) VALUES (?, ?, ?, 'NA', 'individual', NULL, ?, ?, 1, 1, 0, 'pending_payment', ?)
      `,
      [
        registrationCode,
        participantId,
        category.id,
        data.medicalConditions || null,
        data.allergies || null,
        category.fee_inr,
      ]
    );

    return NextResponse.json({
      registrationId: regResult.lastInsertRowid,
      registrationCode,
      amountInr: category.fee_inr,
      categoryName: category.name,
    });
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json({ error: "Failed to create registration" }, { status: 500 });
  }
}
