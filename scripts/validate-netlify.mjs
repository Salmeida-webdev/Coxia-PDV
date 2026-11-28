import assert from "node:assert/strict";
import { readFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const site = resolve(root, "dist/site");
const html = await readFile(resolve(site, "index.html"), "utf8");
const worker = await readFile(resolve(root, "dist/coxia-pdv-api.mjs"), "utf8");
const config = await readFile(resolve(root, "netlify.toml"), "utf8");
const edge = await readFile(resolve(root, "netlify/edge-functions/security-headers.ts"), "utf8");

assert.match(html, /src="\/assets\/coxia-symbol\.png"/);
assert.match(html, /\/assets\/coxia-logo\.png/);
assert.doesNotMatch(html, /__(?:LOGO|WORDMARK)__/);
assert.match(worker, /export default \{ async fetch/);
assert.match(worker, /DB/);
assert.match(config, /publish = "dist\/site"/);
assert.match(config, /to = "https:\/\/coxia-pdv-api\.syntra-b2b\.workers\.dev\/api\/:splat"/);
assert.match(edge, /'strict-dynamic'/);
assert.match(edge, /nonce/);
assert.doesNotMatch(edge.match(/script-src[^;]+/)?.[0] ?? "", /'unsafe-inline'/);
const images = await readdir(resolve(site, "assets/products"));
assert.equal(images.filter((name) => name.endsWith(".webp")).length, 18);
for (const name of ["coxia-symbol.png", "coxia-logo.png"]) {
  const image = await stat(resolve(site, "assets", name));
  assert.ok(image.size < 150_000, `${name} should stay optimized, got ${image.size} bytes`);
}
console.log(`Netlify package validated: ${images.length} product images, ${((await stat(resolve(site, "index.html"))).size / 1024).toFixed(0)} KiB HTML.`);
