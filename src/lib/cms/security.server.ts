import { useSession, getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { supabaseAdmin } from "@/lib/supabase.server";
import { LOGIN_ATTEMPT_LIMIT, SESSION_HOURS } from "./model";

export const db = supabaseAdmin;
export async function adminSession() {
  const password = process.env["IMPACT_ADMIN_SESSION_SECRET"];
  if (!password) throw new Error("Administrator access is not configured.");
  setResponseHeader("Cache-Control", "no-store");
  return useSession<{ token?: string }>({
    password,
    name: "impact-admin",
    maxAge: SESSION_HOURS * 3600,
    cookie: { httpOnly: true, secure: true, sameSite: "none", path: "/", partitioned: true },
  });
}
export async function requireAdmin() {
  const session = await adminSession();
  if (!session.data.token) throw new Error("Please sign in to continue.");
  const { data, error } = await db
    .from("cms_admin_sessions")
    .select("id,expires_at")
    .eq("id", session.data.token)
    .maybeSingle();
  if (error || !data || Date.parse(data.expires_at) <= Date.now())
    throw new Error("Your session has expired. Please sign in again.");
  return session;
}
async function digest(code: string, salt: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(code),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: new TextEncoder().encode(salt), iterations: 100000, hash: "SHA-256" },
    key,
    256,
  );
  return Array.from(new Uint8Array(bits), (b) => b.toString(16).padStart(2, "0")).join("");
}
export async function hashCode(code: string) {
  const salt = crypto.randomUUID();
  return `${salt}:${await digest(code, salt)}`;
}
async function matches(code: string, stored: string) {
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  const actual = await digest(code, salt);
  const a = createHash("sha256").update(actual).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}
export async function login(code: string) {
  const secret = process.env["IMPACT_ADMIN_CODE"];
  if (!secret) throw new Error("Administrator access is not configured. Set IMPACT_ADMIN_CODE.");
  // Both a trusted edge IP bucket and a global bucket limit attempts. Never trust a client forwarded IP alone.
  const ip = getRequestHeader("cf-connecting-ip") ?? "shared";
  const bucket =
    "ip:" +
    createHash("sha256")
      .update(ip + process.env["IMPACT_ADMIN_SESSION_SECRET"])
      .digest("hex");
  const results = await Promise.all([
    db.rpc("cms_take_login_attempt", { _id: bucket, _limit: LOGIN_ATTEMPT_LIMIT }),
    db.rpc("cms_take_login_attempt", { _id: "global", _limit: 100 }),
  ]);
  if (results.some((r) => r.error)) throw new Error("Sign in is temporarily unavailable.");
  if (results.some((r) => !r.data))
    return { ok: false, error: "Too many attempts. Try again in 15 minutes." };
  const { data, error } = await db
    .from("cms_admin_security")
    .select("value")
    .eq("id", "credential")
    .maybeSingle();
  if (error) throw new Error("Sign in is temporarily unavailable.");
  let stored = data?.value;
  if (!stored) {
    // A fresh deployment compares the configured secret using the same slow, timing safe verifier.
    stored = await hashCode(secret);
  }
  if (!(await matches(code, stored))) return { ok: false, error: "The access code is incorrect." };
  if (!data) {
    const { error: saveError } = await db
      .from("cms_admin_security")
      .upsert({ id: "credential", value: stored });
    if (saveError) throw new Error("Sign in is temporarily unavailable.");
  }
  const session = await adminSession();
  const token = crypto.randomUUID();
  const { error: sessionError } = await db.from("cms_admin_sessions").insert({
    id: token,
    expires_at: new Date(Date.now() + SESSION_HOURS * 3600000).toISOString(),
  });
  if (sessionError) throw new Error("Sign in is temporarily unavailable.");
  await session.update({ token });
  await db
    .from("cms_admin_security")
    .update({ attempts: 0, window_start: new Date().toISOString() })
    .eq("id", bucket);
  await log("Signed in", "Administrator");
  return { ok: true, error: "" };
}
export async function log(action: string, target: string) {
  const { error } = await db.from("cms_activity").insert({ action, target });
  if (error) console.error("Activity recording unavailable");
}
