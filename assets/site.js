(function () {
  "use strict";
  document.getElementById("year").textContent = new Date().getFullYear();
  const link = document.getElementById("apk-link");
  const status = document.getElementById("release-note");
  const version = document.getElementById("release-version");
  const sha = document.getElementById("release-sha");
  const fallback = "https://github.com/postlainmusic/postlain_launcher/releases";
  function fallbackState() {
    link.href = fallback;
    link.firstChild.textContent = "VIEW GITHUB RELEASES ";
    status.textContent = "No public APK release is available yet.";
    version.textContent = "Not published";
    sha.textContent = "Unavailable";
  }
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 9000);
  fetch("/api/releases", {signal: abort.signal, headers: {"Accept":"application/json"}})
    .then(function (response) { if (!response.ok) throw Error("release metadata unavailable"); return response.json(); })
    .then(function (payload) {
      if (!payload || !payload.available || !payload.download_url || !/^https:\/\/github\.com\/postlainmusic\/postlain_launcher\/releases\/download\//.test(payload.download_url)) {
        fallbackState(); return;
      }
      link.href = payload.download_url;
      link.firstChild.textContent = "DOWNLOAD APK ";
      status.textContent = "Developer preview. Verify the file before installing.";
      version.textContent = payload.version || "Developer preview";
      sha.textContent = payload.sha256 || "See GitHub release for integrity information";
      if (payload.size_bytes) link.title = "APK size: " + (payload.size_bytes / 1048576).toFixed(2) + " MB";
    })
    .catch(fallbackState)
    .finally(function () { clearTimeout(timeout); });
}());