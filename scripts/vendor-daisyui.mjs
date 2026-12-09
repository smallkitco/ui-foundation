// Downloads DaisyUI's standalone plugin files and licence, at the version named in VERSION, into css/vendor/.
// Run by hand when DaisyUI is upgraded; the files are committed.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const root = new URL("..", import.meta.url);
const versions = Object.fromEntries(
  (await readFile(new URL("VERSION", root), "utf8"))
    .trim()
    .split("\n")
    .map((line) => line.split(" "))
);
const version = versions.daisyui;
const vendor = new URL("css/vendor/", root);
await mkdir(vendor, { recursive: true });

const files = {
  "daisyui.mjs": `https://github.com/saadeghi/daisyui/releases/download/v${version}/daisyui.mjs`,
  "daisyui-theme.mjs": `https://github.com/saadeghi/daisyui/releases/download/v${version}/daisyui-theme.mjs`,
  "LICENSE-daisyui": `https://raw.githubusercontent.com/saadeghi/daisyui/v${version}/LICENSE`,
};

for (const [name, url] of Object.entries(files)) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  await writeFile(new URL(name, vendor), Buffer.from(await response.arrayBuffer()));
  console.log(`css/vendor/${name} (daisyui ${version})`);
}
