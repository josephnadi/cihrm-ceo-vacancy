import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";

const password = process.argv[2];

if (!password) {
  console.error("Usage: npm run hash-password -- <your-admin-password>");
  process.exit(1);
}

const hash = bcrypt.hashSync(password, 10);
const jwtSecret = randomBytes(48).toString("hex");

console.log("\nAdd these environment variables in Netlify (Site configuration > Environment variables):\n");
console.log(`ADMIN_USERNAME=admin`);
console.log(`ADMIN_PASSWORD_HASH=${hash}`);
console.log(`JWT_SECRET=${jwtSecret}`);
console.log("\n(Change ADMIN_USERNAME to whatever you like. Keep JWT_SECRET private - it signs admin login sessions.)\n");
