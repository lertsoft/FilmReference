import { resolve } from "node:path";
const proc = Bun.spawn([process.env.DATASHEET_PYTHON ?? "python3", resolve(import.meta.dir, "audit-datasheets.py"), ...process.argv.slice(2)], {
  cwd: resolve(import.meta.dir, ".."), stdout: "inherit", stderr: "inherit",
});
process.exit(await proc.exited);
