import jwt from "jsonwebtoken";

const COOKIE_NAME = "cihrm_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not set");
  }
  return secret;
}

export function createSessionToken(username) {
  return jwt.sign({ sub: username }, getSecret(), { expiresIn: SESSION_TTL_SECONDS });
}

export function setSessionCookie(context, token) {
  context.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NETLIFY_DEV !== "true",
    sameSite: "Strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(context) {
  context.cookies.delete(COOKIE_NAME);
}

// Returns the decoded session (e.g. { sub: username }) or null if missing/invalid.
export function requireAuth(context) {
  const token = context.cookies.get(COOKIE_NAME);
  if (!token) return null;
  try {
    return jwt.verify(token, getSecret());
  } catch {
    return null;
  }
}
