import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const dbPath = path.join(cwd, ".data", "jeevan360-db.json");
const uploadsDir = path.join(cwd, ".data", "uploads");
const hasSupabase =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

console.log("=== JEEVAN360 AUTH DOCTOR ===");
console.log("CWD:", cwd);
console.log("Auth mode:", hasSupabase ? "supabase" : "local_demo_file_store");
console.log("Absolute DB path:", dbPath);
console.log("DB exists:", fs.existsSync(dbPath));
console.log("Uploads dir exists:", fs.existsSync(uploadsDir));

if (fs.existsSync(dbPath)) {
  const stat = fs.statSync(dbPath);
  const db = JSON.parse(fs.readFileSync(dbPath, "utf8"));
  console.log("DB size (bytes):", stat.size);
  console.log("DB modified:", stat.mtime.toISOString());
  console.log("Users count:", Array.isArray(db.users) ? db.users.length : 0);
  console.log("Active sessions count:", Array.isArray(db.sessions) ? db.sessions.length : 0);
  console.log("Assessments count:", Array.isArray(db.assessments) ? db.assessments.length : 0);
  console.log("Vault documents count:", Array.isArray(db.vaultDocuments) ? db.vaultDocuments.length : 0);
  console.log("Policies count:", Array.isArray(db.policies) ? db.policies.length : 0);
} else {
  console.log("Users count: 0 (DB file not created yet)");
}
