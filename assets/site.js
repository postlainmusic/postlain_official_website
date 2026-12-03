(function () {
  "use strict";
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
  const link = document.getElementById("apk-link");
  const status = document.getElementById("release-note");
  const version = document.getElementById("release-version");
  const sha = document.getElementById("release-sha");
  if (!link || !status || !version || !sha) return;
  const fallback = "https://github.com/postlainmusic/postlain_launcher/releases";
  function setLabel(label) { link.textContent = label + " ↗"; }
  function unavailable(message) {
    link.href = fallback;
    setLabel("VIEW GITHUB RELEASES");
    status.textContent = message || "No verified public APK is available.";
    version.textContent = "Not published";
    sha.textContent = "Unavailable";
  }
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 9000);
  fetch("/api/releases", { signal: abort.signal, headers: { Accept: "application/json" } })
    .then(function (response) {
      if (!response.ok) throw new Error("release metadata unavailable");
      return response.json();
    })
    .then(function (item) {
      const trusted = item && item.available && (item.channel === "stable" || item.channel === "preview") &&
        /^https:\/\/github\.com\/postlainmusic\/postlain_launcher\/releases\/download\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\.apk$/.test(item.download_url || "") &&
        /^[a-f0-9]{64}$/i.test(item.sha256 || "");
      if (!trusted) return unavailable();
      link.href = item.download_url;
      setLabel(item.channel === "stable" ? "DOWNLOAD STABLE APK" : "DOWNLOAD DEVELOPER PREVIEW");
      status.textContent = item.channel === "stable"
        ? "Approved stable release. Verify SHA-256 before installing."
        : "DEBUG-SIGNED DEVELOPER PREVIEW. Not production-ready or device-validated.";
      version.textContent = item.version;
      sha.textContent = item.sha256;
      if (item.size_bytes) link.title = "APK size: " + (item.size_bytes / 1048576).toFixed(2) + " MiB";
      const pill = document.getElementById("release-channel");
      if (pill) pill.textContent = item.channel === "stable" ? "APPROVED STABLE" : "DEVELOPER PREVIEW";
    })
    .catch(function () { unavailable("Release status unavailable. Use the verified GitHub Releases page."); })
    .finally(function () { clearTimeout(timeout); });
}());
