import { createDocumentHandler } from "./lib/documents.js";

export const config = { path: "/api/admin/cv/:id", method: ["GET"] };

export default createDocumentHandler("cihrm-cvs");
