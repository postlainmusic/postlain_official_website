const fs = require("fs");

const file = "web/src/pages/index.astro";
let src = fs.readFileSync(file, "utf8");

const oldSameAs = `  sameAs: [
    "https://artist.postlain.com/",
    "https://launcher.postlain.com/",
    "https://lostpain.postlain.com/",
  ],`;
const newSameAs = `  sameAs: [
    "https://youtube.com/@postlain",
    "https://open.spotify.com/artist/1GXZL8RGTHaxQVbo6yFB9n",
    "https://music.apple.com/vn/artist/postlain/1857356536?l=vi",
  ],`;
if (!src.includes(oldSameAs)) {
  throw new Error("oldSameAs block not found");
}
src = src.replace(oldSameAs, newSameAs);

const headingPairs = [
  [
    '<section id="play">\n        <h1>Console</h1>',
    '<section id="play">\n        <h2>Console</h2>',
  ],
  [
    '<section id="personal">\n        <h1>Một tay.<br />Personal</h1>',
    '<section id="personal">\n        <h2>Một tay.<br />Personal</h2>',
  ],
  [
    '<section id="giving">\n        <h1>Doanh thu<br />đi về đâu?</h1>',
    '<section id="giving">\n        <h2>Doanh thu<br />đi về đâu?</h2>',
  ],
  [
    '<section id="future">\n        <p>Hôm nay, Launcher bắt đầu trên Android. Bước tiếp theo là đưa cả game lẫn công việc lên nhiều nền tảng.</p>\n        <h1><a href="/launcher/">Sau chiếc<br />điện thoại.</a></h1>',
    '<section id="future">\n        <p>Hôm nay, Launcher bắt đầu trên Android. Bước tiếp theo là đưa cả game lẫn công việc lên nhiều nền tảng.</p>\n        <h2><a href="/launcher/">Sau chiếc<br />điện thoại.</a></h2>',
  ],
  [
    '<section id="end">\n        <h1>Vì sao một nghệ sĩ<br />lại làm ứng dụng?</h1>',
    '<section id="end">\n        <h2>Vì sao một nghệ sĩ<br />lại làm ứng dụng?</h2>',
  ],
];
for (const [from, to] of headingPairs) {
  if (!src.includes(from)) {
    throw new Error("Heading block not found: " + from.slice(0, 40));
  }
  src = src.replace(from, to);
}

const oldPlaySub = "        <h2>Hai tay.</h2>";
if (!src.includes(oldPlaySub)) {
  throw new Error("oldPlaySub not found");
}
src = src.replace(oldPlaySub, '        <h3 class="play-sub">Hai tay.</h3>');

const cssReplacements = [
  ["#play h2 {", "#play .play-sub {"],
  [".mechanics #play h2 {", ".mechanics #play .play-sub {"],
  [".mechanics #play h2,", ".mechanics #play .play-sub,"],
  ["#play h1 {", "#play h2 {"],
  ["#personal h1 {", "#personal h2 {"],
  ["#giving h1 {", "#giving h2 {"],
  ["#future h1 {", "#future h2 {"],
  ["#end h1 {", "#end h2 {"],
  [".mechanics #play h1", ".mechanics #play h2"],
  [".mechanics #personal h1", ".mechanics #personal h2"],
  [".mechanics #giving h1", ".mechanics #giving h2"],
  [".mechanics #future h1", ".mechanics #future h2"],
  [".mechanics #end h1", ".mechanics #end h2"],
];
for (const [from, to] of cssReplacements) {
  src = src.split(from).join(to);
}

src = src.replace(
  "      h1,\n      p,\n      h2 {",
  "      h1,\n      p,\n      h2,\n      .play-sub {"
);
src = src.replace(
  "      h1,\n      h2 {",
  "      h1,\n      h2,\n      .play-sub {"
);

fs.writeFileSync(file, src, "utf8");
console.log("Patched web/src/pages/index.astro successfully");
