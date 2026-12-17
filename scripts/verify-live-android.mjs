import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { promisify } from "node:util";
import { pathToFileURL } from "node:url";
import { android } from "../lib/qualified-android.mjs";

const origin = "https://launcher.postlain.com";
const api = "/api/releases";
const page = "/download/";
const ceiling = 32 * 1024 * 1024;
const curl = promisify(execFile);

async function download(path, limit) {
  const { stdout } = await curl("curl", [
    "--silent", "--show-error", "--fail", "--proto", "=https",
    "--connect-timeout", "10", "--max-time", "45",
    "--max-filesize", String(limit), "--", origin + path,
  ], { encoding: "buffer", maxBuffer: limit });
  return stdout;
}

export async function verifyLiveAndroid(read = download, expected = android) {
  const [metaBytes, pageBytes] = await Promise.all([
    read(api, 64 * 1024), read(page, 1024 * 1024),
  ]);
  const meta = JSON.parse(metaBytes.toString("utf8"));
  for (const key of ["version", "source_commit", "sha256", "size_bytes"]) {
    if (meta[key] !== expected[key]) throw new Error(`Live release mismatch: ${key}`);
  }
  if (meta.available !== true || meta.signing !== "release" ||
      meta.channel !== "stable" || meta.platform !== "android" ||
      meta.abi !== "arm64-v8a" || meta.app_id !== "com.postlain.launcher" ||
      typeof meta.device_validated !== "boolean") {
    throw new Error("Unexpected live Android release metadata");
  }
  if (!/^[a-f0-9]{64}$/.test(meta.sha256) || !Number.isInteger(meta.size_bytes) ||
      meta.size_bytes < 1024 || meta.size_bytes > ceiling) {
    throw new Error("Invalid APK hash or size");
  }
  const artifact = `/download/android/${meta.sha256}.apk`;
  const html = pageBytes.toString("utf8");
  const apkLink = html.match(/<a\b[^>]*\bid="apk-link"[^>]*>/i)?.[0] ?? "";
  if (meta.download_url !== origin + artifact ||
      !apkLink.includes(`href="${meta.download_url}"`) ||
      !html.includes(meta.version) || !html.includes(meta.sha256)) {
    throw new Error("Visible download button does not match the approved release");
  }
  const bytes = await read(artifact, meta.size_bytes);
  if (bytes.length !== meta.size_bytes ||
      createHash("sha256").update(bytes).digest("hex") !== meta.sha256) {
    throw new Error("Public APK bytes do not match the approved release");
  }
  return { version: meta.version, source_commit: meta.source_commit,
    size_bytes: bytes.length, sha256: meta.sha256, device_validated: meta.device_validated };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const evidence = await verifyLiveAndroid();
    console.log(JSON.stringify(evidence, null, 2));
    console.log("PASS: public release page, API and APK bytes agree.");
    console.log("This does not verify the APK signing certificate, runtime or device UX.");
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
