import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8");
const html = read("index.html");
const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
if (!styleMatch || !styleMatch[1].trim()) {
  throw new Error("sites/finance/index.html must contain a non-empty inline <style> block");
}
if (/<script(?![^>]*type="application\/ld\+json")/i.test(html)) {
  throw new Error("sites/finance/index.html must not contain executable inline scripts");
}
const styleHash = createHash("sha256").update(styleMatch[1], "utf8").digest("base64");
const worker = read("worker.mjs")
  .replace("import html from './index.html'", () => "const html=" + JSON.stringify(html) + ";")
  .replace("'{{STYLE_CSP}}'", () => "'sha256-" + styleHash + "'");

if (worker.includes("{{STYLE_CSP}}")) {
  throw new Error("Unresolved {{STYLE_CSP}} placeholder in sites/finance/worker.mjs");
}
process.stdout.write(worker);
