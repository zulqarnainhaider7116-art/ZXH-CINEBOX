import { mkdir, writeFile } from "node:fs/promises";

const output = "dist";
const upstream = "https://zxh-cinebox.vercel.app";

await mkdir(output, { recursive: true });
await writeFile(
  `${output}/_redirects`,
  `/* ${upstream}/:splat 200\n`,
  "utf8"
);

console.log("Cloudflare Pages proxy output created.");
