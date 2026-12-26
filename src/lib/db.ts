import { createClient as createWebClient } from "@libsql/client/web";
import type { Client, InValue } from "@libsql/client";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

let clientInstance: Client | null = null;
let initPromise: Promise<void> | null = null;

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

async function getClient(): Promise<Client> {
  if (!clientInstance) {
    const tursoUrl = process.env.TURSO_DATABASE_URL;
    if (tursoUrl) {
      // Pure JS HTTP client — zero native binary issues on Netlify/serverless
      clientInstance = createWebClient({
        url: tursoUrl,
        authToken: process.env.TURSO_AUTH_TOKEN,
      }) as unknown as Client;
    } else {
      const { createClient } = await import("@libsql/client");
      const dataDir = path.join(process.cwd(), "data");
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const dbPath = path.join(dataDir, "marathon.db").replace(/\\/g, "/");
      clientInstance = createClient({ url: `file:${dbPath}` });
    }
  }
  return clientInstance;
}

async function initializeSchema(client: Client) {
  const ddlStatements = [
    `CREATE TABLE IF NOT EXISTS event_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      event_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      event_date TEXT NOT NULL,
      event_time TEXT NOT NULL,
      venue TEXT NOT NULL,
      starting_point TEXT NOT NULL,
      finishing_point TEXT NOT NULL,
      expected_participants INTEGER NOT NULL DEFAULT 2500,
      registration_deadline TEXT NOT NULL,
      payment_qr_url TEXT NOT NULL DEFAULT '/images/payment-qr.jpg',
      upi_id TEXT NOT NULL DEFAULT 'aanshalichhabariya@oksbi',
      upi_payee_name TEXT NOT NULL DEFAULT 'Aanshali Chhabariya',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS race_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      distance_km REAL NOT NULL,
      fee_inr INTEGER NOT NULL,
      start_time TEXT NOT NULL,
      description TEXT NOT NULL,
      prizes TEXT NOT NULL DEFAULT '',
      max_slots INTEGER NOT NULL DEFAULT 1000,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      dob TEXT NOT NULL,
      gender TEXT NOT NULL,
      mobile TEXT NOT NULL,
      email TEXT NOT NULL,
      aadhaar_number TEXT NOT NULL DEFAULT '',
      blood_group TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      emergency_contact_name TEXT NOT NULL,
      emergency_contact_relation TEXT NOT NULL,
      emergency_contact_phone TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_participants_email ON participants(email)`,
    `CREATE INDEX IF NOT EXISTS idx_participants_mobile ON participants(mobile)`,
    `CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registration_code TEXT NOT NULL UNIQUE,
      participant_id INTEGER NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
      category_id INTEGER NOT NULL REFERENCES race_categories(id),
      tshirt_size TEXT NOT NULL DEFAULT 'NA',
      registration_type TEXT NOT NULL DEFAULT 'individual',
      group_name TEXT,
      medical_conditions TEXT,
      allergies TEXT,
      running_experience TEXT,
      emergency_medical_info TEXT,
      fitness_declared INTEGER NOT NULL DEFAULT 0,
      terms_accepted INTEGER NOT NULL DEFAULT 0,
      photo_consent INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'pending_payment',
      bib_number TEXT UNIQUE,
      verified_by_admin INTEGER NOT NULL DEFAULT 0,
      amount_inr INTEGER NOT NULL,
      email_status TEXT NOT NULL DEFAULT 'not_sent',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_registrations_code ON registrations(registration_code)`,
    `CREATE INDEX IF NOT EXISTS idx_registrations_participant ON registrations(participant_id)`,
    `CREATE INDEX IF NOT EXISTS idx_registrations_category ON registrations(category_id)`,
    `CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      registration_id INTEGER NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
      gateway TEXT NOT NULL,
      gateway_order_id TEXT NOT NULL UNIQUE,
      gateway_payment_id TEXT UNIQUE,
      gateway_signature TEXT,
      method TEXT,
      amount_inr INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'created',
      failure_reason TEXT,
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_payments_registration ON payments(registration_id)`,
    `CREATE TABLE IF NOT EXISTS announcements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      priority TEXT NOT NULL DEFAULT 'normal',
      published INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'organizer',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE TABLE IF NOT EXISTS otp_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      identifier TEXT NOT NULL,
      code_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    `CREATE INDEX IF NOT EXISTS idx_otp_identifier ON otp_tokens(identifier)`,
    `CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
  ];

  for (const sql of ddlStatements) {
    await client.execute(sql);
  }

  const alterStatements = [
    "ALTER TABLE race_categories ADD COLUMN prizes TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE participants ADD COLUMN aadhaar_number TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE participants ADD COLUMN blood_group TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE event_settings ADD COLUMN payment_qr_url TEXT NOT NULL DEFAULT '/images/payment-qr.jpg'",
    "ALTER TABLE event_settings ADD COLUMN upi_id TEXT NOT NULL DEFAULT 'aanshalichhabariya@oksbi'",
    "ALTER TABLE event_settings ADD COLUMN upi_payee_name TEXT NOT NULL DEFAULT 'Aanshali Chhabariya'",
  ];
  for (const sql of alterStatements) {
    try {
      await client.execute(sql);
    } catch {}
  }

  const ev = await client.execute("SELECT id FROM event_settings WHERE id = 1");
  if (ev.rows.length === 0) {
    await client.execute({
      sql: `INSERT INTO event_settings (
        id, event_name, tagline, event_date, event_time, venue,
        starting_point, finishing_point, expected_participants, registration_deadline,
        payment_qr_url, upi_id, upi_payee_name
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        1,
        "SOHAGPUR MARATHON - 2027",
        "TATVAM — RUN FOR DYING EARTH",
        "2027-01-17",
        "06:00 AM IST",
        "Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram - 461771",
        "Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram",
        "Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram",
        2500,
        "2027-01-14",
        "/images/payment-qr.jpg",
        "aanshalichhabariya@oksbi",
        "Aanshali Chhabariya",
      ],
    });
  }

  const catRes = await client.execute("SELECT COUNT(*) as count FROM race_categories");
  if (Number(catRes.rows[0]?.count ?? 0) === 0) {
    const categories: InValue[][] = [
      [
        "under-16-3km",
        "Under 16 (Boys & Girls) – 3 KM",
        3,
        150,
        "07:00 AM",
        "3 KM Youth Marathon for Boys & Girls under 16 years. Reporting time 6:00 AM at Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram.",
        "1st Prize: ₹3,100/- Cash + GOLD MEDAL | 2nd Prize: ₹2,100/- Cash + SILVER MEDAL | 3rd Prize: ₹1,100/- Cash + BRONZE MEDAL",
        1000,
        1,
      ],
      [
        "womens-open-5km",
        "Women's Open Category – 5 KM",
        5,
        200,
        "06:45 AM",
        "District Level Open 5 KM race for women. Reporting time 6:00 AM at Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram.",
        "1st Prize: ₹5,100/- Cash + GOLD MEDAL | 2nd Prize: ₹3,100/- Cash + SILVER MEDAL | 3rd Prize: ₹2,100/- Cash + BRONZE MEDAL",
        1000,
        2,
      ],
      [
        "mens-open-7km",
        "Men's Open Category – 7 KM",
        7,
        250,
        "06:30 AM",
        "District Level Open 7 KM race for men. Reporting time 6:00 AM at Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram.",
        "1st Prize: ₹7,100/- Cash + GOLD MEDAL | 2nd Prize: ₹5,100/- Cash + SILVER MEDAL | 3rd Prize: ₹3,100/- Cash + BRONZE MEDAL",
        1000,
        3,
      ],
    ];
    for (const args of categories) {
      await client.execute({
        sql: `INSERT INTO race_categories (slug, name, distance_km, fee_inr, start_time, description, prizes, max_slots, is_active, sort_order)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
        args,
      });
    }
  }

  const admRes = await client.execute("SELECT COUNT(*) as count FROM admins");
  if (Number(admRes.rows[0]?.count ?? 0) === 0) {
    await client.execute({
      sql: "INSERT INTO admins (email, name, password_hash, role) VALUES (?, ?, ?, ?)",
      args: ["admin@marathon.org", "Race Director", hashPassword("Admin@Marathon2027"), "super_admin"],
    });
  }

  const annRes = await client.execute("SELECT COUNT(*) as count FROM announcements");
  if (Number(annRes.rows[0]?.count ?? 0) === 0) {
    await client.execute({
      sql: "INSERT INTO announcements (title, body, priority, published) VALUES (?, ?, ?, 1)",
      args: [
        "Reporting Time: 6:00 AM on Sunday, 17 Jan 2027",
        "All participants must report by 6:00 AM at Near Shankar Mandir, Ramganj Ward, Sohagpur, Narmadapuram - 461771.",
        "important",
      ],
    });
    await client.execute({
      sql: "INSERT INTO announcements (title, body, priority, published) VALUES (?, ?, ?, 1)",
      args: [
        "Exciting Cash Prizes & Medals Across All Categories",
        "Win cash prizes up to ₹7,100/- plus Gold, Silver, and Bronze medals across Under 16 (3 KM), Women's Open (5 KM), and Men's Open (7 KM).",
        "normal",
      ],
    });
  }
}

async function readyClient(): Promise<Client> {
  const client = await getClient();
  if (!initPromise) {
    initPromise = initializeSchema(client).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return client;
}

export async function queryAll<T = Record<string, unknown>>(
  sql: string,
  args: InValue[] = []
): Promise<T[]> {
  const client = await readyClient();
  const res = await client.execute({ sql, args });
  return res.rows.map((r) => ({ ...r })) as unknown as T[];
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  args: InValue[] = []
): Promise<T | undefined> {
  const rows = await queryAll<T>(sql, args);
  return rows[0];
}

export async function execute(
  sql: string,
  args: InValue[] = []
): Promise<{ lastInsertRowid: number; rowsAffected: number }> {
  const client = await readyClient();
  const res = await client.execute({ sql, args });
  return {
    lastInsertRowid: Number(res.lastInsertRowid ?? 0),
    rowsAffected: res.rowsAffected,
  };
}
