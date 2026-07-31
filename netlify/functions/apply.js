import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";
import { jsonResponse } from "./lib/http.js";

export const config = { path: "/api/apply", method: ["POST"] };

const MAX_CV_SIZE = 4 * 1024 * 1024; // 4 MB
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async (req) => {
  let formData;
  try {
    formData = await req.formData();
  } catch {
    return jsonResponse(400, { error: "Invalid form submission." });
  }

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const cv = formData.get("cv");

  if (!name || name.length > 200) {
    return jsonResponse(400, { error: "Please provide your full name." });
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return jsonResponse(400, { error: "Please provide a valid email address." });
  }
  if (!(cv instanceof File) || cv.size === 0) {
    return jsonResponse(400, { error: "Please attach your CV." });
  }
  if (cv.size > MAX_CV_SIZE) {
    return jsonResponse(400, { error: "CV file is too large. Maximum size is 4 MB." });
  }
  const extension = (cv.name.match(/\.[^.]+$/) || [""])[0].toLowerCase();
  if (!ALLOWED_TYPES.has(cv.type) && !ALLOWED_EXTENSIONS.includes(extension)) {
    return jsonResponse(400, { error: "CV must be a PDF or Word document (.pdf, .doc, .docx)." });
  }

  const id = randomUUID();
  const submittedAt = new Date().toISOString();

  const cvStore = getStore({ name: "cihrm-cvs", consistency: "strong" });
  const applicationsStore = getStore({ name: "cihrm-applications", consistency: "strong" });

  const cvBuffer = await cv.arrayBuffer();
  await cvStore.set(id, cvBuffer, {
    metadata: {
      contentType: cv.type || "application/octet-stream",
      originalFilename: cv.name,
    },
  });

  await applicationsStore.setJSON(id, {
    id,
    name,
    email,
    cvFilename: cv.name,
    cvSize: cv.size,
    submittedAt,
    reviewed: false,
    reviewedAt: null,
  });

  return jsonResponse(201, { message: "Your application has been submitted successfully." });
};
