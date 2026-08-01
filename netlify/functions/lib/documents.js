import { getStore } from "@netlify/blobs";
import { requireAuth } from "./auth.js";
import { jsonResponse, unauthorizedResponse } from "./http.js";

export function createDocumentHandler(storeName) {
  return async (req, context) => {
    if (!requireAuth(context)) {
      return unauthorizedResponse();
    }

    const { id } = context.params;
    if (!id) {
      return jsonResponse(404, { error: "Document not found." });
    }

    const store = getStore({ name: storeName, consistency: "strong" });
    const result = await store.getWithMetadata(id, { type: "arrayBuffer" });

    if (!result) {
      return jsonResponse(404, { error: "Document not found." });
    }

    const { data, metadata } = result;
    const filename = ((metadata && metadata.originalFilename) || `document-${id}`).replace(/"/g, "");
    const contentType = (metadata && metadata.contentType) || "application/octet-stream";

    return new Response(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${filename}"`,
      },
    });
  };
}
