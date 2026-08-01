import { createDocumentHandler } from "./lib/documents.js";

export const config = { path: "/api/admin/vision/:id", method: ["GET"] };

export default createDocumentHandler("cihrm-visions");
