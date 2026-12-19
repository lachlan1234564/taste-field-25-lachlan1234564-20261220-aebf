// Optional responsive exports. The finished site does not run these tools.
// Use the supplied skill's local Chrome runner and the original Oria PNGs.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { startChrome, openTab } from "../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs";

const out = "site/images";
mkdirSync(out, { recursive: true });
const browser = startChrome({ base: ".taste-skill/chrome", args: ["--disable-background-networking"] });
try {
  await browser.ready;
  const tab = await openTab(browser);
  for (const id of ["biancolilla", "tonda-iblea"]) {
    for (const serving of [false, true]) {
      const name = id + (serving ? "-serving" : "");
      const png = readFileSync(`inputs/${name}.png`).toString("base64");
      const exports = await tab.evaluate(async ({png, serving}) => {
        const photo = new Image();
        photo.src = "data:image/png;base64," + png;
        await photo.decode();
        // Both studio shots use the same glass. The studio mask also caught a
        // piece of the cast shadow, so follow the outline by hand for the bag.
        const bottle = new Path2D(`M478 89 Q478 77 511 76 Q550 72 602 76
          Q635 77 635 89 L635 127 Q629 135 632 141 Q636 146 632 152
          Q635 158 633 161 Q637 167 633 179 Q631 183 624 183 L629 277
          C630 300 638 314 653 322 C702 345 718 379 718 432 L718 553
          L720 555 L720 1012 L718 1014 L718 1265 C717 1308 707 1311 693 1316
          C639 1334 487 1336 428 1316 C402 1307 401 1291 401 1258 L401 1014
          L399 1011 L398 556 L399 554 L399 433 C399 378 419 345 467 323
          C481 316 487 298 487 276 L490 184 Q481 182 480 178 L480 165
          Q479 161 482 160 Q479 156 482 150 Q478 144 482 139 Q483 135 478 129 Z`);
        function exportPhoto(width, cut = false) {
          const w = cut ? 336 : photo.naturalWidth;
          const h = cut ? 1272 : photo.naturalHeight;
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = Math.round(width * h / w);
          const ctx = canvas.getContext("2d");
          ctx.imageSmoothingQuality = "high";
          ctx.scale(width / w, canvas.height / h);
          if (cut) {
            ctx.translate(-391, -66);
            ctx.clip(bottle);
          }
          ctx.drawImage(photo, 0, 0);
          return canvas.toDataURL("image/webp", cut ? .955 : .91).split(",")[1];
        }
        const files = {};
        for (const width of serving ? [640, 1008, 1536] : [488, 800, 1122]) {
          files[width] = exportPhoto(width);
        }
        if (!serving) {
          files.bottle = exportPhoto(336, true);
          files.mini = exportPhoto(104, true);
        }
        return files;
      }, {png, serving});
      for (const [suffix, result] of Object.entries(exports)) {
        const file = `${out}/${name}-${suffix}.webp`;
        const bytes = Buffer.from(result, "base64");
        writeFileSync(file, bytes);
        console.log(file, bytes.length);
      }
    }
  }
  await tab.close();
} finally {
  await browser.close();
}
