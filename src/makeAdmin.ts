import { createDb } from './db.js';

// Usage: npx tsx src/makeAdmin.ts user@example.com
const email = process.argv[2]?.trim();

if (!email) {
  console.error('Usage: npx tsx src/makeAdmin.ts <email>');
  process.exit(1);
}

const db = createDb();
const result = db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email);
db.close();

if (result.changes === 0) {
  console.error(`No user found with email ${email}. Register first, then run this again.`);
  process.exit(1);
}
console.log(`${email} is now an admin. Log in again to get a token with the new role.`);
