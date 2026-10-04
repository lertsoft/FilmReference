import { filmStocks } from "../src/lib/data/filmStocks";
import { sources } from "../src/lib/data/sources";

const path = process.argv[2];
if (!path) throw new Error("Usage: bun run scripts/export-datasheet-input.ts /tmp/film-sources.json");
await Bun.write(path, JSON.stringify({ films: filmStocks, sources }, null, 2) + "\n");
console.log(`Exported ${filmStocks.length} films and ${sources.length} sources to ${path}`);
