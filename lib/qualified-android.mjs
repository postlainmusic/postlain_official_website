// Approved after APK signature, native CI and emulator checks on the same application sources.
// The web channel is independent of the installed launcher's OTA catalog.
export const android = Object.freeze({
  version: "1.0.149",
  source_commit: "a2f80a5550da5c25bb38f4deecc4b1926f0ec706",
  sha256: "ae0b9bc8a78ed2c877f366b11877cf4e03b68ee8634d4e1a28b542739809a9f1",
  size_bytes: 8475023,
  published_at: "2026-12-17T10:17:35+00:00"
});
export const objectKey = "web/android/" + android.sha256 + ".apk";
export const fileId = android.sha256 + ".apk";
export const filename = "POSTLAIN-Launcher-" + android.version + ".apk";
export async function currentRelease(bucket) {
  if (!bucket) return null;
  const object = await bucket.head(objectKey);
  if (!object || object.size !== android.size_bytes || !/^[a-f0-9]{64}$/.test(android.sha256)) return null;
  return {...android, available:true, channel:"preview", signing:"release",
    platform:"android", abi:"arm64-v8a", app_id:"com.postlain.launcher",
    filename, device_validated:false,
    download_url:"https://launcher.postlain.com/download/android/" + fileId};
}
export async function verifiedBytes(object, approval) {
  if (!object || object.size !== approval.size_bytes || object.size < 1024 || object.size > 33554432) return null;
  const bytes=await object.arrayBuffer();
  if (bytes.byteLength !== approval.size_bytes) return null;
  const hash=await crypto.subtle.digest("SHA-256",bytes);
  const digest=Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,"0")).join("");
  return digest===approval.sha256 ? bytes : null;
}
