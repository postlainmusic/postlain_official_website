# POSTLAIN CV
The CV is a standalone Pages site. From this directory, run `npm ci`
and `npm run build`; publish the two generated files from `dist/`.
The main ecosystem and Launcher build outputs are unaffected.

The HTML renders the full CV, links, and SVG without a 3D download. On eligible
browsers the Three.js bundle loads after the orbit becomes visible. The
intro ends automatically after 3.4 seconds; it can be replayed and stops
when off screen. No CDN, 3D model, texture, or continuous background loop is
required. Reduced motion, data saving, low-end device hints, and unavailable
WebGL retain the SVG. The build refuses a bundle over 144 KiB gzip.
