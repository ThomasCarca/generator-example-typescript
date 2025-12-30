import { existsSync, mkdirSync, createWriteStream, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const rows = parseInt(process.argv[2]) || 100000;
const dataDir = join(__dirname, "../data");
const output = join(dataDir, "sample.csv");

if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

console.log(`Generating ${rows.toLocaleString()} rows...`);

const stream = createWriteStream(output);
stream.write("id,name,value\n");

for (let i = 0; i < rows; i++) {
  const value = Math.random().toFixed(4);
  stream.write(`${i},item-${i},${value}\n`);
}

stream.end(() => {
  const size = (statSync(output).size / 1024 / 1024).toFixed(2);
  console.log(`Created ${output} (${size} MB)`);
});
