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
  const serverVerified = link.hasAttribute("href") && /^https:\/\/launcher\.postlain\.com\/download\/android\/[a-f0-9]{12}\.apk$/.test(link.getAttribute("href") || "");
  if (!serverVerified) unavailable("Checking for the newest verified developer preview…");
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 9000);
  fetch("/api/releases", { signal: abort.signal, headers: { Accept: "application/json" } })
    .then(function (response) {
      if (!response.ok) throw new Error("release metadata unavailable");
      return response.json();
    })
    .then(function (item) {
      const trusted = item && item.available && item.channel === "preview" && item.signing === "debug" &&
        item.device_validated === false &&
        /^https:\/\/launcher\.postlain\.com\/download\/android\/[a-f0-9]{12}\.apk$/.test(item.download_url || "") &&
        /^[a-f0-9]{64}$/.test(item.sha256 || "") && item.size_bytes > 1024;
      if (!trusted) return unavailable();
      link.href = item.download_url;
      link.removeAttribute("aria-disabled");
      link.textContent = "DOWNLOAD LATEST DEVELOPER PREVIEW ↗";
      status.textContent = "DEBUG-SIGNED DEVELOPER PREVIEW. Verify SHA-256; not production or device validated.";
      version.textContent = item.version;
      sha.textContent = item.sha256;
      link.title = "APK size: " + (item.size_bytes / 1048576).toFixed(2) + " MiB";
      const pill = document.getElementById("release-channel");
      if (pill) pill.textContent = "DEVELOPER PREVIEW";
    })
    .catch(function () { if (!serverVerified) unavailable("Download metadata temporarily unavailable. Try again later."); })
    .finally(function () { clearTimeout(timeout); });
}());
