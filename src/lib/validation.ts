import { z } from "zod";
import { isValidAadhaar, isValidIndianMobile } from "./validators";

export const registrationSchema = z.object({
  // Step 1: Runner & Race Details
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid date of birth is required"),
  gender: z.enum(["Male", "Female", "Non-Binary", "Prefer not to say"]),
  mobile: z
    .string()
    .trim()
    .refine(isValidIndianMobile, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  aadhaarNumber: z
    .string()
    .trim()
    .refine(isValidAadhaar, "Enter a valid 12-digit Aadhaar Card number (checksum failed)"),
  bloodGroup: z.enum(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"]),
  address: z.string().trim().min(5, "Complete address is required").max(250),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pinCode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),

  // Emergency Contact
  emergencyContactName: z.string().trim().min(2, "Emergency contact name is required").max(100),
  emergencyContactRelation: z.string().trim().min(2, "Relationship is required").max(50),
  emergencyContactPhone: z
    .string()
    .trim()
    .refine(isValidIndianMobile, "Enter a valid 10-digit emergency phone number"),

  // Race Selection
  categoryId: z.number().int().positive("Select a race category"),

  // Step 2: Medical & Single Terms Acceptance
  medicalConditions: z.string().trim().max(400).optional().nullable(),
  allergies: z.string().trim().max(300).optional().nullable(),
  termsAccepted: z.literal(true, {
    message: "Please accept the Terms & Conditions to proceed",
  }),
});

export type RegistrationInput = z.infer<typeof registrationSchema>;

export const participantUpdateSchema = z.object({
  registrationCode: z.string().trim().min(4),
  address: z.string().trim().min(5).max(250),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pinCode: z.string().trim().regex(/^\d{6}$/),
  emergencyContactName: z.string().trim().min(2).max(100),
  emergencyContactRelation: z.string().trim().min(2).max(50),
  emergencyContactPhone: z.string().trim().regex(/^[6-9]\d{9}$/),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(150),
  message: z.string().trim().min(10).max(2000),
});
