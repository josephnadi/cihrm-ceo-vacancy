export function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export function unauthorizedResponse() {
  return jsonResponse(401, { error: "Not authenticated." });
}
