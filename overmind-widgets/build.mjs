// `npm run build` builds every widget and writes dist/catalog.json.
// `npm run build -- robots-table` builds only one widget.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { build } from "vite";

const all = readdirSync("widgets", { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();
const names = process.argv.slice(2).length ? process.argv.slice(2) : all;

for (const name of names) {
  if (!all.includes(name)) {
    throw new Error(`No widget named ${name}`);
  }
  await build({
    configFile: false,
    root: resolve("widgets", name),
    base: "./",
    plugins: [react()],
    build: { outDir: resolve("dist", name), emptyOutDir: true },
  });
}

// Write catalog.json listing every non-internal widget for dynamic discovery.
const catalog = all
  .filter((name) => !name.startsWith("_"))
  .map((name) => {
    const pkg = JSON.parse(readFileSync(resolve("widgets", name, "package.json"), "utf8"));
    return {
      id: name,
      title: pkg.overmind?.title ?? name,
      path: `${name}/index.html`,
      ...(pkg.overmind?.columns ? { columns: pkg.overmind.columns } : {}),
      ...(pkg.overmind?.rows ? { rows: pkg.overmind.rows } : {}),
    };
  });

writeFileSync(resolve("dist", "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`);
