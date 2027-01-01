import { app } from "./app.js";
import { env } from "./config/env.js";
import { closeDatabase } from "./db/client.js";

const server = app.listen(env.PORT, env.HOST, () => {
  console.log(`FRIENDS API listening on http://${env.HOST}:${env.PORT}`);
});

let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log(`${signal} received. Shutting down FRIENDS API.`);

  server.close(async (error: Error | undefined) => {
    try {
      await closeDatabase();
    } catch (closeError) {
      console.error("Database shutdown failed:", closeError);
      process.exitCode = 1;
    }

    if (error) {
      console.error("HTTP server shutdown failed:", error);
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
