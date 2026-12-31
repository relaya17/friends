import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

type Command = "help" | "status" | "doctor";

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const root = resolve(currentDirectory, "../../..");

function printHelp(): void {
  console.log(`
FRIENDS CLI

Commands:
  help       Show available commands
  status     Show the current project structure
  doctor     Check basic development prerequisites
`);
}

function printStatus(): void {
  const checks = [
    ["Root package", "package.json"],
    ["Workspace", "pnpm-workspace.yaml"],
    ["Lockfile", "pnpm-lock.yaml"],
    ["Server app", "apps/server/package.json"],
    ["Web app", "apps/web/package.json"],
    ["CLI app", "apps/cli/package.json"],
    ["Core package", "packages/core/package.json"],
    ["Contracts package", "packages/contracts/package.json"],
    ["Config package", "packages/config/package.json"]
  ] as const;

  console.log("FRIENDS project status");
  console.log("----------------------");

  for (const [label, relativePath] of checks) {
    const present = existsSync(resolve(root, relativePath));
    console.log(`${present ? "PRESENT" : "MISSING"}  ${label}`);
  }

  console.log("\nFile checks only. Services are not checked.");
}

function runDoctor(): void {
  console.log("FRIENDS environment doctor");
  console.log("--------------------------");

  const nodeVersion = process.versions.node;
  const [major = 0, minor = 0] = nodeVersion.split(".").map(Number);
  const nodeSupported = major > 22 || (major === 22 && minor >= 12);

  console.log(
    `${nodeSupported ? "PASS" : "FAIL"}  Node.js ${nodeVersion} (required: >=22.12)`
  );

  const requiredFiles = [
    "package.json",
    "pnpm-workspace.yaml",
    "pnpm-lock.yaml",
    "tsconfig.base.json"
  ];

  let failed = false;

  for (const file of requiredFiles) {
    const present = existsSync(resolve(root, file));
    console.log(`${present ? "PASS" : "FAIL"}  ${file}`);
    if (!present) failed = true;
  }

  console.log(`INFO  Platform: ${process.platform}`);
  console.log(`INFO  Architecture: ${process.arch}`);

  if (!nodeSupported || failed) {
    process.exitCode = 1;
  }
}

function main(): void {
  const rawCommand = process.argv[2] ?? "help";

  if (
    rawCommand !== "help" &&
    rawCommand !== "status" &&
    rawCommand !== "doctor"
  ) {
    console.error(`Unknown command: ${rawCommand}`);
    printHelp();
    process.exitCode = 1;
    return;
  }

  const command: Command = rawCommand;

  switch (command) {
    case "help":
      printHelp();
      break;
    case "status":
      printStatus();
      break;
    case "doctor":
      runDoctor();
      break;
  }
}

main();