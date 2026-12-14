import crypto from "crypto";
import { db } from "./db";

export interface UserRow {
  id: string;
  email: string;
  username: string;
  password_hash: string;
  goals: string;
  level: string;
  hsk_level: number | null;
  experience: string;
  created_at: string;
}

// --- пароли: scrypt + соль, никогда не храним plaintext ---
export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(pw: string, stored: string): boolean {
  try {
    const [salt, hash] = stored.split(":");
    const test = crypto.scryptSync(pw, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(test, "hex"));
  } catch {
    return false;
  }
}

// --- users ---
export function getUserByEmail(email: string): UserRow | undefined {
  return db
    .prepare("SELECT * FROM users WHERE lower(email) = lower(?)")
    .get(email) as UserRow | undefined;
}

export function getUserById(id: string): UserRow | undefined {
  return db.prepare("SELECT * FROM users WHERE id = ?").get(id) as
    | UserRow
    | undefined;
}

export function insertUser(data: {
  email: string;
  username: string;
  password: string;
}): UserRow {
  const id = crypto.randomUUID();
  const row: UserRow = {
    id,
    email: data.email,
    username: data.username,
    password_hash: hashPassword(data.password),
    goals: "[]",
    level: "beginner",
    hsk_level: null,
    experience: "",
    created_at: new Date().toISOString(),
  };
  db.prepare(
    `INSERT INTO users (id, email, username, password_hash, goals, level, hsk_level, experience, created_at)
     VALUES (@id, @email, @username, @password_hash, @goals, @level, @hsk_level, @experience, @created_at)`
  ).run(row);
  return row;
}

export function updateUserProfile(
  id: string,
  patch: {
    goals?: string[];
    level?: string;
    hsk_level?: number | null;
    experience?: string;
  }
): UserRow | undefined {
  const cur = getUserById(id);
  if (!cur) return undefined;
  const next: UserRow = {
    ...cur,
    goals: patch.goals ? JSON.stringify(patch.goals) : cur.goals,
    level: patch.level ?? cur.level,
    hsk_level: patch.hsk_level === undefined ? cur.hsk_level : patch.hsk_level,
    experience: patch.experience ?? cur.experience,
  };
  db.prepare(
    `UPDATE users SET goals = @goals, level = @level, hsk_level = @hsk_level, experience = @experience WHERE id = @id`
  ).run(next);
  return next;
}

// --- sessions ---
const SESSION_TTL = 1000 * 60 * 60 * 24 * 7; // 7 дней

export function createSession(userId: string): string {
  const token = crypto.randomBytes(32).toString("hex");
  db.prepare(
    "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)"
  ).run(token, userId, Date.now() + SESSION_TTL);
  return token;
}

export function getSessionUser(token: string): UserRow | undefined {
  if (!token) return undefined;
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at > ?`
    )
    .get(token, Date.now()) as UserRow | undefined;
  return row;
}

export function destroySession(token: string): void {
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

// --- публичное представление (без хэша) ---
export function toPublicUser(u: UserRow) {
  return {
    id: u.id,
    email: u.email,
    username: u.username,
    goals: JSON.parse(u.goals || "[]") as string[],
    level: u.level,
    hsk_level: u.hsk_level,
    experience: u.experience,
  };
}