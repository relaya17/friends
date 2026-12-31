import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  unlinkSync,
  writeFileSync
} from "node:fs";
import { dirname, resolve } from "node:path";
import { spawn, spawnSync } from "node:child_process";
import process from "node:process";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const root = resolve(scriptDirectory, "../..");
const runtimeDirectory = resolve(root, ".friends");
const logsDirectory = resolve(runtimeDirectory, "logs");
const pidFile = resolve(runtimeDirectory, "dev.json");
const logFile = resolve(logsDirectory, "dev.log");

const command = process.argv[2] ?? "help";

function prepareDirectories() {
  mkdirSync(logsDirectory, { recursive: true });
}

function readProcessInfo() {
  if (!existsSync(pidFile)) return null;

  try {
    return JSON.parse(readFileSync(pidFile, "utf8"));
  } catch {
    return null;
  }
}

function isProcessRunning(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;

  if (process.platform === "win32") {
    const result = spawnSync(
      "tasklist.exe",
      ["/FI", `PID eq ${pid}`, "/FO", "CSV", "/NH"],
      { encoding: "utf8", windowsHide: true }
    );

    return result.status === 0 && result.stdout.includes(`"${pid}"`);
  }

  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function removePidFile() {
  if (existsSync(pidFile)) unlinkSync(pidFile);
}

function showHelp() {
  console.log(`
FRIENDS Development Manager

Commands:
  pnpm dev       Start API and Web
  pnpm run stop  Stop development services
  pnpm run restart
  pnpm run status
  pnpm run logs
`);
}

async function start() {
  prepareDirectories();

  const current = readProcessInfo();

  if (current && isProcessRunning(current.pid)) {
    console.log(`FRIENDS is already running (PID ${current.pid}).`);
    return;
  }

  removePidFile();

  const logHandle = openSync(logFile, "a");

  const serviceCommand =
    "pnpm --parallel --filter @friends/server --filter @friends/web run dev";

  const executable = process.platform === "win32"
    ? (process.env.ComSpec ?? "cmd.exe")
    : "pnpm";

  const args = process.platform === "win32"
    ? ["/d", "/s", "/c", serviceCommand]
    : [
        "--parallel",
        "--filter", "@friends/server",
        "--filter", "@friends/web",
        "run", "dev"
      ];

  const child = spawn(executable, args, {
    cwd: root,
    detached: true,
    windowsHide: true,
    stdio: ["ignore", logHandle, logHandle],
    shell: false
  });

  try {
    await new Promise((resolveSpawn, rejectSpawn) => {
      child.once("spawn", resolveSpawn);
      child.once("error", rejectSpawn);
    });

    if (child.pid === undefined) {
      throw new Error("Could not obtain development process ID.");
    }

    writeFileSync(
      pidFile,
      JSON.stringify({
        pid: child.pid,
        startedAt: new Date().toISOString(),
        services: ["@friends/server", "@friends/web"]
      }, null, 2),
      "utf8"
    );

    child.unref();

    console.log("FRIENDS development services started.");
    console.log(`Process ID: ${child.pid}`);
    console.log("API: http://127.0.0.1:3001");
    console.log("Web: http://127.0.0.1:5173");
    console.log("Use 'pnpm run status' to inspect the process.");
    console.log("Use 'pnpm run logs' to view output.");
  } catch (error) {
    console.error("Could not start development services:", error);
    process.exitCode = 1;
  } finally {
    closeSync(logHandle);
  }
}

function stop() {
  const info = readProcessInfo();

  if (!info || !isProcessRunning(info.pid)) {
    removePidFile();
    console.log("FRIENDS development services are not running.");
    return;
  }

  console.log(`Stopping development process ${info.pid}...`);

  if (process.platform === "win32") {
    const result = spawnSync(
      "taskkill.exe",
      ["/PID", String(info.pid), "/T", "/F"],
      { encoding: "utf8", windowsHide: true }
    );

    if (result.status !== 0) {
      console.error(result.stderr || result.stdout);
      process.exitCode = 1;
      return;
    }
  } else {
    try {
      process.kill(-info.pid, "SIGTERM");
    } catch (error) {
      console.error("Could not stop process:", error);
      process.exitCode = 1;
      return;
    }
  }

  removePidFile();
  console.log("Development process stop command completed.");
}

function status() {
  const info = readProcessInfo();

  if (!info) {
    console.log("STOPPED  No development process record found.");
    return;
  }

  if (isProcessRunning(info.pid)) {
    console.log(`RUNNING  PID ${info.pid}`);
    console.log(`Started: ${info.startedAt}`);
    console.log(`Services: ${info.services.join(", ")}`);
  } else {
    console.log(`STOPPED  Stale process record for PID ${info.pid}`);
    console.log("Run pnpm run stop to clean up the record.");
  }
}

function logs() {
  if (!existsSync(logFile)) {
    console.log("No development log exists yet.");
    return;
  }

  const lines = readFileSync(logFile, "utf8").split(/\r?\n/);
  console.log(lines.slice(-100).join("\n"));
}

async function main() {
  switch (command) {
    case "start":
      await start();
      break;
    case "stop":
      stop();
      break;
    case "restart":
      stop();
      await start();
      break;
    case "status":
      status();
      break;
    case "logs":
      logs();
      break;
    default:
      showHelp();
  }
}

await main();