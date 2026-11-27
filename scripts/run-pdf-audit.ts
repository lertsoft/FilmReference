import { resolve } from "node:path";

function hasPypdf(pythonBin: string): boolean {
  const check = Bun.spawnSync([pythonBin, "-c", "import pypdf, cryptography"], {
    stdout: "ignore",
    stderr: "ignore",
  });
  return check.exitCode === 0;
}

const explicitPython = process.env.DATASHEET_PYTHON;
const cmd = explicitPython
  ? [explicitPython]
  : hasPypdf("python3")
    ? ["python3"]
    : ["uv", "run", "--with", "pypdf==6.10.0", "--with", "cryptography", "python"];

const proc = Bun.spawn([...cmd, resolve(import.meta.dir, "audit-datasheets.py"), ...process.argv.slice(2)], {
  cwd: resolve(import.meta.dir, ".."), stdout: "inherit", stderr: "inherit",
});
process.exit(await proc.exited);
