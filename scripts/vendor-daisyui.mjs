// Downloads DaisyUI's standalone plugin files and licence into css/vendor/.
// Run by hand when DaisyUI is upgraded: change the version below, run it, and commit css/vendor/.
import { writeFile, mkdir } from "node:fs/promises";

const version = "5.8.3";
const vendor = new URL("../css/vendor/", import.meta.url);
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
