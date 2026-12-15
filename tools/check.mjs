// Renders a few frames of one or more elements in several presets and puts them on one contact
// sheet, so you (or Claude) can check an element at every size at a glance.
//   node tools/check.mjs <element-id> [more ids] [--presets=yt-1080p,vertical-1080,square]
//        [--frames=10,30,60] [--palette=lima-negro] [--invert]
// Output: out/check/<id>.jpg (needs ffmpeg for the sheet; the single frames are always kept).
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const ids = args.filter((a) => !a.startsWith("--"));
const opt = Object.fromEntries(
  args.filter((a) => a.startsWith("--")).map((a) => {
    const [k, v] = a.slice(2).split("=");
    return [k, v ?? true];
  }),
);
if (ids.length === 0) {
  console.error("Usage: node tools/check.mjs <element-id> [--presets=...] [--frames=...] [--palette=...] [--invert]");
  process.exit(1);
}

const presets = String(opt.presets ?? "yt-1080p,vertical-1080,square").split(",");
const CHROME = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = process.env.REMOTION_CHROME ?? (fs.existsSync(CHROME) ? CHROME : undefined);
const chromiumOptions = { gl: "swangle" };
const TILE_H = 400;

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });

function hasFfmpeg() {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

for (const id of ids) {
  const dir = path.resolve("out/check", id);
  fs.mkdirSync(dir, { recursive: true });
  const rows = [];
  const sizes = [];
  for (const preset of presets) {
    const inputProps = {
      preset,
      ...(opt.palette ? { palette: opt.palette } : {}),
      ...(opt.invert ? { invert: true } : {}),
    };
    const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable, chromiumOptions });
    const d = composition.durationInFrames;
    const frames = opt.frames
      ? String(opt.frames).split(",").map(Number)
      : [0.15, 0.4, 0.65, 0.9].map((f) => Math.min(d - 1, Math.round(f * d)));
    const files = [];
    for (const frame of frames) {
      const output = path.join(dir, `${preset}-${frame}.jpg`);
      await renderStill({
        composition,
        serveUrl,
        output,
        frame,
        inputProps,
        imageFormat: "jpeg",
        jpegQuality: 80,
        scale: TILE_H / composition.height,
        browserExecutable,
        chromiumOptions,
      });
      files.push(output);
    }
    rows.push(files);
    sizes.push(composition.width / composition.height);
    console.log(`${id} · ${preset} · frames ${frames.join(", ")}`);
  }
  if (hasFfmpeg()) {
    const inputs = rows.flat().flatMap((f) => ["-i", f]);
    const parts = [];
    let k = 0;
    rows.forEach((row, r) => {
      const labels = row.map(() => `[${k++}:v]`).join("");
      parts.push(`${labels}hstack=inputs=${row.length}[r${r}]`);
    });
    const widths = rows.map((row, r) => row.length * Math.round(TILE_H * sizes[r]));
    const maxW = Math.max(...widths) + 8;
    const padded = rows.map((_, r) => `[r${r}]pad=w=${maxW}:h=${TILE_H}:x=0:y=0:color=0x202020[p${r}]`);
    const stack = `${rows.map((_, r) => `[p${r}]`).join("")}vstack=inputs=${rows.length},crop=w=iw:h=ih[out]`;
    const sheet = path.resolve("out/check", `${id}.jpg`);
    execFileSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", [...parts, ...padded, stack].join(";"), "-map", "[out]", "-q:v", "4", sheet]);
    console.log(`Sheet: ${sheet}`);
  } else {
    console.log(`Frames in ${dir}`);
  }
}
