import { runDatabaseMigrations } from "../src/lib/server/schema";

async function main() {
  await runDatabaseMigrations();
  console.log("Database migrations completed successfully.");
}

main().catch((error) => {
  console.error("Database migration failed:", error);
  process.exit(1);
});
