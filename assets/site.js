(function () {
  "use strict";
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  const link = document.getElementById("apk-link");
  const status = document.getElementById("release-note");
  const version = document.getElementById("release-version");
  const sha = document.getElementById("release-sha");
  if (!link || !status || !version || !sha) return;
  function unavailable(message) {
    link.removeAttribute("href");
    link.setAttribute("aria-disabled", "true");
    link.textContent = "DOWNLOAD UNAVAILABLE";
    status.textContent = message || "No verified public APK is available yet.";
    version.textContent = "Not published";
    sha.textContent = "Unavailable";
  }
  const serverVerified = link.hasAttribute("href") && /^https:\/\/launcher\.postlain\.com\/download\/android\/[a-f0-9]{64}\.apk$/.test(link.getAttribute("href") || "");
  if (!serverVerified) unavailable("Checking for the verified Android release…");
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 9000);
  fetch("/api/releases", { signal: abort.signal, headers: { Accept: "application/json" } })
    .then(function (response) {
      if (!response.ok) throw new Error("release metadata unavailable");
      return response.json();
    })
    .then(function (item) {
      const trusted = item && item.available && item.channel === "stable" && item.signing === "release" && item.app_id === "com.postlain.launcher" &&
        item.platform === "android" && item.abi === "arm64-v8a" &&
        /^https:\/\/launcher\.postlain\.com\/download\/android\/[a-f0-9]{64}\.apk$/.test(item.download_url || "") &&
        /^[a-f0-9]{64}$/.test(item.sha256 || "") && item.download_url.endsWith("/"+item.sha256+".apk") && Number.isSafeInteger(item.size_bytes) && item.size_bytes > 1024 && item.size_bytes <= 33554432;
      if (!trusted) return unavailable();
      link.href = item.download_url;
      link.removeAttribute("aria-disabled");
      link.textContent = "DOWNLOAD APK " + item.version + " ↗";
      status.textContent = "Signed Android APK · " + (item.size_bytes / 1048576).toFixed(2) + " MiB · ARM64";
      version.textContent = item.version;
      sha.textContent = item.sha256;
      link.title = "APK size: " + (item.size_bytes / 1048576).toFixed(2) + " MiB";
      const pill = document.getElementById("release-channel");
      if (pill) pill.textContent = "STABLE · ANDROID";
    })
    .catch(function () { if (!serverVerified) unavailable("Download metadata temporarily unavailable. Try again later."); })
    .finally(function () { clearTimeout(timeout); });
}());
