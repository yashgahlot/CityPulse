import { app } from "./app.js";
import { pool } from "./config/database.js";
import { env } from "./config/env.js";

const server = app.listen(env.port, () => {
  console.log(`MOMS API listening on http://localhost:${env.port}`);
});

async function shutdown() {
  await pool.end();
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
