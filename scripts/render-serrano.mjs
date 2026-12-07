// Renders the AmandaSerrano composition to out/ using the preinstalled Chromium.
// Run from the project root: node scripts/render-serrano.mjs
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import path from "node:path";
const BE = "/opt/pw-browsers/chromium";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "AmandaSerrano", browserExecutable: BE, chromeMode: "chrome-for-testing" });
let last = -10;
await renderMedia({
  composition, serveUrl, codec: "h264", crf: 18,
  browserExecutable: BE, chromeMode: "chrome-for-testing",
  outputLocation: "out/amanda-serrano-tiktok.mp4",
  onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p >= last + 10) { last = p; console.log(p + "%"); } },
});
console.log("done");
