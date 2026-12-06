// `npm run build` builds every widget; `npm run build -- todo` builds only one.

import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { build } from "vite";

const all = readdirSync("widgets", { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);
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
