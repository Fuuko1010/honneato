import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(
  process.env.ADMIN_JWT_SECRET ?? "change-this-secret"
);

export async function signAdminToken(companyId: string): Promise<string> {
  return new SignJWT({ companyId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(SECRET);
}

export async function verifyAdminToken(
  token: string
): Promise<{ companyId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return { companyId: payload.companyId as string };
  } catch {
    return null;
  }
}

export function getTokenFromCookies(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(/honneato_admin=([^;]+)/);
  return match ? match[1] : null;
}
