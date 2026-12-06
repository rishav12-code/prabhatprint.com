import { cookies, headers } from "next/headers";
import { createHmac, randomBytes, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE = "pp_admin";
/**
 * Admin password — set ADMIN_PASSWORD in the environment to override this default.
 */
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin@123";
const TTL = 12 * 60 * 60 * 1000;

function signature(payload: string) {
  return createHmac("sha256", ADMIN_PASSWORD).update(payload).digest("hex");
}

export function passwordMatches(value: string) {
  if (!ADMIN_PASSWORD) return false;
  return timingSafeEqual(Buffer.from(signature(`password:${value}`)), Buffer.from(signature(`password:${ADMIN_PASSWORD}`)));
}

/** Expiring signed session; neither browser nor API responses receive the password. */
export function adminToken() {
  const payload = `${Date.now()}.${randomBytes(18).toString("hex")}`;
  return `${payload}.${signature(payload)}`;
}

export async function isAdmin(): Promise<boolean> {
  if (!ADMIN_PASSWORD) return false;
  try {
    const [h, c] = await Promise.all([headers(), cookies()]);
    const token = h.get("x-admin-token") || c.get(ADMIN_COOKIE)?.value || "";
    const [issued, nonce, sig, extra] = token.split(".");
    if (!issued || !nonce || !sig || extra || !/^[0-9a-f]{64}$/.test(sig)) return false;
    const age = Date.now() - Number(issued);
    if (!Number.isFinite(age) || age < 0 || age > TTL) return false;
    return timingSafeEqual(Buffer.from(signature(`${issued}.${nonce}`)), Buffer.from(sig));
  } catch { return false; }
}

export const ADMIN_UNAUTHORIZED = { error: "Your admin session has expired. Please sign in again." };
