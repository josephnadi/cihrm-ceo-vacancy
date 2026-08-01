import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";
import { jsonResponse } from "./lib/http.js";

export const config = { path: "/api/apply", method: ["POST"] };

const MAX_DOCUMENT_SIZE = 4 * 1024 * 1024; // 4 MB
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateDocument(file, label) {
  if (!(file instanceof File) || file.size === 0) {
    return `Please attach your ${label}.`;
  }
  if (file.size > MAX_DOCUMENT_SIZE) {
    return `${label} is too large. Maximum size is 4 MB.`;
  }
  const extension = (file.name.match(/\.[^.]+$/) || [""])[0].toLowerCase();
  if (!ALLOWED_TYPES.has(file.type) && !ALLOWED_EXTENSIONS.includes(extension)) {
    return `${label} must be a PDF or Word document (.pdf, .doc, .docx).`;
  }
  return null;
}

function validateReferee(name, email, label) {
  if (!name || name.length > 200) {
    return `Please provide the ${label} referee's name.`;
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return `Please provide a valid email address for the ${label} referee.`;
  }
  return null;
}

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
  const applicationLetter = formData.get("applicationLetter");
  const visionStatement = formData.get("visionStatement");
  const referee1Name = String(formData.get("referee1Name") || "").trim();
  const referee1Email = String(formData.get("referee1Email") || "").trim();
  const referee2Name = String(formData.get("referee2Name") || "").trim();
  const referee2Email = String(formData.get("referee2Email") || "").trim();

  if (!name || name.length > 200) {
    return jsonResponse(400, { error: "Please provide your full name." });
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return jsonResponse(400, { error: "Please provide a valid email address." });
  }

  const documentError =
    validateDocument(applicationLetter, "application letter") ||
    validateDocument(cv, "CV") ||
    validateDocument(visionStatement, "vision statement");
  if (documentError) {
    return jsonResponse(400, { error: documentError });
  }

  const refereeError =
    validateReferee(referee1Name, referee1Email, "work-related") ||
    validateReferee(referee2Name, referee2Email, "academic");
  if (refereeError) {
    return jsonResponse(400, { error: refereeError });
  }

  const id = randomUUID();
  const submittedAt = new Date().toISOString();

  const cvStore = getStore({ name: "cihrm-cvs", consistency: "strong" });
  const letterStore = getStore({ name: "cihrm-letters", consistency: "strong" });
  const visionStore = getStore({ name: "cihrm-visions", consistency: "strong" });
  const applicationsStore = getStore({ name: "cihrm-applications", consistency: "strong" });

  await Promise.all([
    cv.arrayBuffer().then((buffer) =>
      cvStore.set(id, buffer, {
        metadata: { contentType: cv.type || "application/octet-stream", originalFilename: cv.name },
      })
    ),
    applicationLetter.arrayBuffer().then((buffer) =>
      letterStore.set(id, buffer, {
        metadata: {
          contentType: applicationLetter.type || "application/octet-stream",
          originalFilename: applicationLetter.name,
        },
      })
    ),
    visionStatement.arrayBuffer().then((buffer) =>
      visionStore.set(id, buffer, {
        metadata: {
          contentType: visionStatement.type || "application/octet-stream",
          originalFilename: visionStatement.name,
        },
      })
    ),
  ]);

  await applicationsStore.setJSON(id, {
    id,
    name,
    email,
    cvFilename: cv.name,
    cvSize: cv.size,
    applicationLetterFilename: applicationLetter.name,
    applicationLetterSize: applicationLetter.size,
    visionStatementFilename: visionStatement.name,
    visionStatementSize: visionStatement.size,
    referees: {
      workRelated: { name: referee1Name, email: referee1Email },
      academic: { name: referee2Name, email: referee2Email },
    },
    submittedAt,
    reviewed: false,
    reviewedAt: null,
  });

  return jsonResponse(201, { message: "Your application has been submitted successfully." });
};
