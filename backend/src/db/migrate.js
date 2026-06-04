const fs = require("fs/promises");
const path = require("path");
const { getPool } = require("./pool");

async function migrate() {
  const pool = getPool();
  const migrationPath = path.join(__dirname, "../../migrations/001_init.sql");
  const sql = await fs.readFile(migrationPath, "utf8");
  await pool.query(sql);
  await pool.end();
  console.log("Database migrations applied");
}

migrate().catch((error) => {
  console.error(error);
  process.exit(1);
});
