import { getStore } from "@netlify/blobs";
import { requireAuth } from "./lib/auth.js";
import { jsonResponse, unauthorizedResponse } from "./lib/http.js";

export const config = { path: "/api/admin/cv/:id", method: ["GET"] };

export default async (req, context) => {
  if (!requireAuth(context)) {
    return unauthorizedResponse();
  }

  const { id } = context.params;
  const store = getStore({ name: "cihrm-cvs", consistency: "strong" });
  const result = await store.getWithMetadata(id, { type: "arrayBuffer" });

  if (!result) {
    return jsonResponse(404, { error: "CV not found." });
  }

  const { data, metadata } = result;
  const filename = ((metadata && metadata.originalFilename) || `cv-${id}`).replace(/"/g, "");
  const contentType = (metadata && metadata.contentType) || "application/octet-stream";

  return new Response(data, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
};
