import { clearSessionCookie } from "./lib/auth.js";
import { jsonResponse } from "./lib/http.js";

export const config = { path: "/api/admin/logout", method: ["POST"] };

export default async (req, context) => {
  clearSessionCookie(context);
  return jsonResponse(200, { message: "Logged out." });
};
