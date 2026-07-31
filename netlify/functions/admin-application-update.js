import { getStore } from "@netlify/blobs";
import { requireAuth } from "./lib/auth.js";
import { jsonResponse, unauthorizedResponse } from "./lib/http.js";

export const config = { path: "/api/admin/applications/:id", method: ["PATCH"] };

export default async (req, context) => {
  if (!requireAuth(context)) {
    return unauthorizedResponse();
  }

  const { id } = context.params;

  let body;
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const store = getStore({ name: "cihrm-applications", consistency: "strong" });
  const application = await store.get(id, { type: "json" });
  if (!application) {
    return jsonResponse(404, { error: "Application not found." });
  }

  const reviewed = Boolean(body && body.reviewed);
  application.reviewed = reviewed;
  application.reviewedAt = reviewed ? new Date().toISOString() : null;

  await store.setJSON(id, application);

  return jsonResponse(200, { application });
};
