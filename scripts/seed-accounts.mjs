// One-off seeder: creates an admin and a user account with hashed passwords.
// Run with: node scripts/seed-accounts.mjs
import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnv() {
  try {
    const file = readFileSync(resolve(process.cwd(), ".env.local"), "utf8");
    for (const line of file.split("\n")) {
      const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
    }
  } catch {}
}

loadEnv();

const uri = process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_DB || "verifyme";

if (!uri) {
  console.error("MONGODB_URI missing");
  process.exit(1);
}

const ACCOUNTS = [
  {
    username: "Sadaqat Admin",
    email: "admin@sadaqat.local",
    password: "Admin@Sadaqat2026",
    role: "admin",
  },
  {
    username: "Demo User",
    email: "user@sadaqat.local",
    password: "User@Sadaqat2026",
    role: "user",
  },
];

const client = new MongoClient(uri);
await client.connect();
const db = client.db(DB_NAME);
const users = db.collection("users");

const now = new Date();

for (const acc of ACCOUNTS) {
  const hashed = await bcrypt.hash(acc.password, 10);
  const result = await users.updateOne(
    { email: acc.email },
    {
      $set: {
        username: acc.username,
        email: acc.email,
        password: hashed,
        role: acc.role,
        lastLogin: now,
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true }
  );
  console.log(
    `${result.upsertedCount ? "created" : "updated"} ${acc.role.padEnd(5)}  ${acc.email}  ${acc.password}`
  );
}

await client.close();
