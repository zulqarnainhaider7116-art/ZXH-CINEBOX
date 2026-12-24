import { mkdir, writeFile } from "node:fs/promises";

const output = "dist";

await mkdir(output, { recursive: true });
await writeFile(
  `${output}/index.html`,
  "<!doctype html><html><head><meta charset=\"utf-8\"><title>CineBox</title></head><body></body></html>\n",
  "utf8"
);

console.log("Cloudflare Pages proxy assets created.");
