import bcrypt from "bcryptjs";
import { createSessionToken, setSessionCookie } from "./lib/auth.js";
import { jsonResponse } from "./lib/http.js";

export const config = { path: "/api/admin/login", method: ["POST"] };

export default async (req, context) => {
  console.log("[debug] NETLIFY_DEV=%s CONTEXT=%s", process.env.NETLIFY_DEV, process.env.CONTEXT);
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!adminUsername || !adminPasswordHash) {
    return jsonResponse(500, {
      error: "Admin account is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD_HASH and JWT_SECRET.",
    });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return jsonResponse(400, { error: "Invalid request." });
  }

  const username = String((body && body.username) || "");
  const password = String((body && body.password) || "");

  if (!username || !password) {
    return jsonResponse(400, { error: "Username and password are required." });
  }

  const validPassword = await bcrypt.compare(password, adminPasswordHash);
  const validUsername = username === adminUsername;

  if (!validUsername || !validPassword) {
    return jsonResponse(401, { error: "Invalid username or password." });
  }

  const token = createSessionToken(adminUsername);
  setSessionCookie(context, token);

  return jsonResponse(200, { message: "Logged in." });
};
