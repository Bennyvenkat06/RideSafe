import { neon } from "@neondatabase/serverless";
import { readFile } from "node:fs/promises";

async function run() {
  // Local scripts also work with environment variables injected by CI.
  try {
    process.loadEnvFile(".env.local");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const mode = process.argv[2];
  if (!["inspect", "init", "seed"].includes(mode)) throw new Error("mode");
  const direct = neon(process.env.DATABASE_URL_UNPOOLED);
  if (mode === "inspect") {
    for (const [label, sql] of [
      ["pooled", neon(process.env.DATABASE_URL)],
      ["direct", direct],
    ]) {
      await sql.query("SELECT 1");
      console.log(label + " connection OK");
    }
    const tables = await direct.query(
      "SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY 1,2",
    );
    console.table(tables);
    return;
  }
  const source = await readFile(
    new URL("../db/" + mode + ".sql", import.meta.url),
    "utf8",
  );
  // Statements in these two SQL files are separated by a line containing -- next.
  const statements = source
    .split(/^-- next\s*$/m)
    .map((s) => s.trim())
    .filter(Boolean);
  await direct.transaction(
    statements.map((statement) => direct.query(statement)),
  );
  console.log("RideSafe database " + mode + " complete.");
}
run().catch(() => {
  console.error(
    "Database operation failed. Check the server environment and database access.",
  );
  process.exitCode = 1;
});
