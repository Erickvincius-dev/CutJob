import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "cutjob_admin";
const SESSION_DAYS = 7;

function signature(exp: number) {
  const secret = process.env.ADMIN_SECRET ?? "dev-secret-change-me";
  return createHmac("sha256", secret).update(`admin:${exp}`).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export async function isAdmin() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_NAME)?.value;
  if (!raw) return false;

  const [expValue, sig] = raw.split(".");
  const exp = Number(expValue);
  if (!Number.isFinite(exp) || exp * 1000 < Date.now()) return false;
  if (!sig || !safeEqual(sig, signature(exp))) return false;

  return Boolean(process.env.ADMIN_PASSWORD);
}

export async function signIn(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;

  const actual = createHash("sha256").update(password).digest();
  const wanted = createHash("sha256").update(expected).digest();
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return false;

  const exp = Math.floor(Date.now() / 1000) + SESSION_DAYS * 24 * 60 * 60;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, `${exp}.${signature(exp)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return true;
}

export async function signOut() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}