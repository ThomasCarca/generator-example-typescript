import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = join(__dirname, "../data/sample.csv");

const fmt = (bytes: number) => (bytes / 1024 / 1024).toFixed(2) + " MB";

if (!existsSync(DATA_FILE)) {
  console.error(`Error: Data file not found: ${DATA_FILE}`);
  console.error(`Run 'npm run generate' first to create test data.`);
  process.exit(1);
}

console.log("=== ARRAY APPROACH ===\n");

const memStart = process.memoryUsage().heapUsed;
console.log(`Initial memory: ${fmt(memStart)}`);

const content = readFileSync(DATA_FILE, "utf8");
const lines = content.split("\n").filter(Boolean);
const headers = lines[0].split(",");

const records = lines.slice(1).map((line) => {
  const values = line.split(",");
  return Object.fromEntries(headers.map((h, i) => [h, values[i]]));
});

const memAfterLoad = process.memoryUsage().heapUsed;
console.log(`After loading ${records.length.toLocaleString()} records: ${fmt(memAfterLoad)}`);

let sum = 0;
for (const row of records) {
  sum += parseFloat(row.value);
}

const memFinal = process.memoryUsage().heapUsed;

console.log(`\nResult: sum = ${sum.toFixed(2)}`);
console.log(`Peak memory: ${fmt(memFinal)}`);
console.log(`Memory increase: ${fmt(memFinal - memStart)}`);
