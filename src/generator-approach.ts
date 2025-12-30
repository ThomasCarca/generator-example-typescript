import { existsSync, createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_FILE = join(__dirname, "../data/sample.csv");

const fmt = (bytes: number) => (bytes / 1024 / 1024).toFixed(2) + " MB";

interface Record {
  value: string;
  [key: string]: string;
}

async function* streamRecords(filePath: string): AsyncGenerator<Record> {
  const rl = createInterface({
    input: createReadStream(filePath, "utf8"),
    crlfDelay: Infinity,
  });

  let headers: string[] | null = null;

  for await (const line of rl) {
    if (!line) continue;

    if (!headers) {
      headers = line.split(",");
      continue;
    }

    const values = line.split(",");
    yield Object.fromEntries(headers.map((h, i) => [h, values[i]])) as Record;
  }
}

async function main() {
  if (!existsSync(DATA_FILE)) {
    console.error(`Error: Data file not found: ${DATA_FILE}`);
    console.error(`Run 'npm run generate' first to create test data.`);
    process.exit(1);
  }

  console.log("=== GENERATOR APPROACH ===\n");

  const memStart = process.memoryUsage().heapUsed;
  console.log(`Initial memory: ${fmt(memStart)}`);

  let count = 0;
  let sum = 0;
  let memPeak = memStart;

  for await (const row of streamRecords(DATA_FILE)) {
    count++;
    sum += parseFloat(row.value);

    if (count % 10000 === 0) {
      const mem = process.memoryUsage().heapUsed;
      if (mem > memPeak) memPeak = mem;
    }
  }

  const memFinal = process.memoryUsage().heapUsed;
  if (memFinal > memPeak) memPeak = memFinal;

  console.log(`Processed ${count.toLocaleString()} records`);
  console.log(`\nResult: sum = ${sum.toFixed(2)}`);
  console.log(`Peak memory: ${fmt(memPeak)}`);
  console.log(`Memory increase: ${fmt(memPeak - memStart)}`);
}

main().catch(console.error);
