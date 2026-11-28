import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const siteDir = resolve(root, "dist/site");
const productsDir = resolve(root, "assets/products");
await rm(resolve(root, "dist"), { recursive: true, force: true });
await mkdir(resolve(siteDir, "assets/products"), { recursive: true });

const html = (await readFile(resolve(root, "app/index.html"), "utf8"))
  .replaceAll("__LOGO__", "/assets/coxia-symbol.png")
  .replaceAll("__WORDMARK__", "/assets/coxia-logo.png");
await writeFile(resolve(siteDir, "index.html"), html);
for (const asset of ["coxia-symbol.png", "coxia-logo.png", "parts-catalog-sheet.webp"]) {
  await cp(resolve(root, "assets", asset), resolve(siteDir, "assets", asset));
}
for (const name of await readdir(productsDir)) {
  if (name.endsWith(".webp")) await cp(resolve(productsDir, name), resolve(siteDir, "assets/products", name));
}

const handler = await readFile(resolve(root, "worker/handler.mjs"), "utf8");
const exportStart = handler.lastIndexOf("\nexport default {");
if (exportStart < 0) throw new Error("Worker entrypoint could not be generated from handler.mjs.");
const apiWorker = `${handler.slice(0, exportStart)}\nexport default { async fetch(request, env) {\n  const url = new URL(request.url);\n  if (!url.pathname.startsWith("/api/")) return new Response("Not found", { status: 404 });\n  return handle(request, env);\n} };\n`;
await writeFile(resolve(root, "dist/coxia-pdv-api.mjs"), apiWorker);

console.log(`Built Netlify site with ${(await readdir(resolve(siteDir, "assets/products"))).length} unique product images and separate Cloudflare API Worker.`);
