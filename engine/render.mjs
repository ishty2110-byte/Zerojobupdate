// Render a video spec to MP4 (silent, ready for your voiceover), plus a cover image and cues.json (sound-effect timings).
//   node engine/render.mjs studio/<date>/_source/<id>/spec.json   -> video.mp4 + cover.jpg
//   node engine/render.mjs <spec.json> --preview 2,8.5,20               -> preview PNGs only
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
const req = createRequire(import.meta.url);
let pw; // local install first, then the global one
try { pw = req("playwright"); } catch { pw = req(execSync("npm root -g").toString().trim() + "/playwright"); }
const { chromium } = pw;
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const specPath = resolve(process.argv[2]);
const outDir = dirname(specPath);
const spec = JSON.parse(readFileSync(specPath, "utf8"));
const pv = process.argv.indexOf("--preview");
const FPS = spec.fps || 30, TAIL = 0.8;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.goto("file://" + join(here, "stage.html"));
const total = await page.evaluate(async s => { await document.fonts.ready; return ZJU.init(s); }, spec);
await page.evaluate(() => document.fonts.ready);
writeFileSync(join(outDir, "cues.json"), JSON.stringify({ total, cues: await page.evaluate(() => ZJU.cues()) }));

async function frame(t, type = "jpeg") {
  await page.evaluate(t => ZJU.render(t), t);
  return page.screenshot(type === "jpeg" ? { type, quality: 92 } : { type });
}

if (pv > 0) {
  for (const t of process.argv[pv + 1].split(",").map(Number)) {
    writeFileSync(join(outDir, `preview_${t}.png`), await frame(t, "png"));
  }
  await browser.close();
  process.exit(0);
}

// cover (thumbnail) at coverAt seconds, with all animations settled
await page.evaluate(() => document.getElementById("caps").style.visibility = "hidden"); // clean thumbnail
writeFileSync(join(outDir, "cover.jpg"), await frame(spec.coverAt ?? 2.6));
await page.evaluate(() => document.getElementById("caps").style.visibility = "");

const dur = total + TAIL, n = Math.round(dur * FPS);
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
  "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
  "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(FPS),
  "-c:a", "aac", "-shortest", "-movflags", "+faststart", join(outDir, "video.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((res, rej) => ff.on("close", c => c === 0 ? res() : rej(new Error("ffmpeg " + c))));
const t0 = Date.now();
for (let i = 0; i < n; i++) {
  const buf = await frame(i / FPS);
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
  if (i % (FPS * 10) === 0) process.stdout.write(`  ${spec.id}: ${(i / FPS).toFixed(0)}s/${dur.toFixed(0)}s\n`);
}
ff.stdin.end();
await done;
await browser.close();
console.log(`  ${spec.id}: done ${dur.toFixed(1)}s in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
