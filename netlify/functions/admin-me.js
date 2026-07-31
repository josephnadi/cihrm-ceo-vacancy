import { requireAuth } from "./lib/auth.js";
import { jsonResponse, unauthorizedResponse } from "./lib/http.js";

export const config = { path: "/api/admin/me", method: ["GET"] };

export default async (req, context) => {
  const session = requireAuth(context);
  if (!session) {
    return unauthorizedResponse();
  }
  return jsonResponse(200, { authenticated: true, username: session.sub });
};
