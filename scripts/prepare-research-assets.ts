import { copyFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
// Public, reviewed evidence only. No repository paths or private photo data are exported by directory copying.
const files = [
  ["research/film-resolution/calculation-inputs.json", "calculation-inputs.json"],
  ["research/datasheets/derivative-investigation.json", "derivative-investigation.json"],
  ["research/film-resolution/mtf-chart-audit.png", "mtf-chart-audit.png"],
  ["research/film-resolution/additional-mtf-audit.png", "additional-mtf-audit.png"],
  ...["adox-cms20-current-sheet.pdf", "kodak-tmax-100-sheet.pdf", "kodak-tmax-400-sheet.pdf"].map(name => [`research/film-resolution/documents/${name}`, `documents/${name}`])
];
for (const [source, destination] of files) {
  const target = resolve("static/research-assets", destination);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(source), target);
}
// Generated app snapshots keep Vite imports inside src; these public ledgers remain the canonical sources.
for (const [source, name] of [["research/film-resolution/calculation-inputs.json", "calculation-inputs.json"], ["research/datasheets/derivative-investigation.json", "derivative-investigation.json"]]) {
  const target = resolve("src/lib/data/reviewedResearch", name);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(resolve(source), target);
}
console.log(`Prepared ${files.length} reviewed public research assets and two app snapshots.`);
