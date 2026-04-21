// Applies a migration file against the production Supabase.
// Usage: node supabase/scripts/apply-migration.mjs supabase/migrations/0001_add_faqs.sql
import fs from "node:fs";
import postgres from "postgres";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node supabase/scripts/apply-migration.mjs <path>");
  process.exit(1);
}

const url = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
if (!url) {
  console.error("Missing POSTGRES_URL_NON_POOLING / POSTGRES_URL in env.");
  process.exit(1);
}

const sqlBody = fs.readFileSync(file, "utf8");
const sql = postgres(url, { ssl: "require", max: 1 });

try {
  await sql.unsafe(sqlBody);
  console.log(`Applied: ${file}`);
} catch (err) {
  console.error(`Failed: ${file}`);
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 2 });
}
