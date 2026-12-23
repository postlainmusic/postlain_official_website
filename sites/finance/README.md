# finance.postlain.com

Run `node build.mjs > /tmp/finance-worker.mjs` from this directory. Deploy the resulting ES module to postlain-finance-download with R2 binding FILES pointing to postlain-finance-releases.

Publish only signed com.postlain.finance.family releases with a higher versionCode and the same certificate. Replace latest.apk in a single PUT including custom metadata version, versionCode and sha256 (lowercase hex). Never publish the keystore. Verify /latest.json and hash the downloaded /download body after the PUT. Both endpoints and the HTML use the same object. Do not store versioned copies.

Hướng dẫn cập nhật nội dung và bảng màu Obsidian cho POSTLAIN Life 5.0: [FINANCE_SITE_UPDATE_5.0.md](../../docs/FINANCE_SITE_UPDATE_5.0.md).
