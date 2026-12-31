import process from "node:process";

console.log("FRIENDS Environment Check");
console.log("-------------------------");
console.log(`Node.js: ${process.version}`);
console.log(`Platform: ${process.platform}`);
console.log(`Architecture: ${process.arch}`);
console.log("Environment report completed.");