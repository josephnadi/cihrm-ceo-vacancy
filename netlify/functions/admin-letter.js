import { createDocumentHandler } from "./lib/documents.js";

export const config = { path: "/api/admin/letter/:id", method: ["GET"] };

export default createDocumentHandler("cihrm-letters");
