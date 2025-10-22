import "dotenv/config";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

const sql = postgres(process.env.DATABASE_URL!, { max: 1 }); // max 1 untuk migrasi
const db = drizzle(sql);

async function main() {
  console.log("🚀 Running migrations...");
  await migrate(db, { migrationsFolder: "drizzle" }); // <-- HARUS sama dengan 'out'
  await sql.end();
  console.log("✅ Done");
}

main().catch(async (err) => {
  console.error("❌ Migration failed:", err);
  await sql.end();
  process.exit(1);
});
