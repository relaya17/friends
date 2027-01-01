import { cpSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const source = resolve(root, "apps/parents/dist");
const destination = resolve(root, "apps/web/dist/parents");

mkdirSync(destination, { recursive: true });
cpSync(source, destination, { recursive: true });
console.log("Parents app copied to apps/web/dist/parents");
