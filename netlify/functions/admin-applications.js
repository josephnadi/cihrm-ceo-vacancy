import { getStore } from "@netlify/blobs";
import { requireAuth } from "./lib/auth.js";
import { jsonResponse, unauthorizedResponse } from "./lib/http.js";

export const config = { path: "/api/admin/applications", method: ["GET"] };

export default async (req, context) => {
  if (!requireAuth(context)) {
    return unauthorizedResponse();
  }

  const store = getStore({ name: "cihrm-applications", consistency: "strong" });
  const { blobs } = await store.list();

  const applications = (
    await Promise.all(
      blobs.map(({ key }) => store.get(key, { type: "json" }).catch(() => null))
    )
  )
    .filter(Boolean)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  return jsonResponse(200, { applications });
};
