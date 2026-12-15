// Builds the element docs from the catalog in src/registry.
//
//   node tools/build-docs.mjs                 render every preview and write every page
//   node tools/build-docs.mjs --missing       render only the previews that do not exist yet
//   node tools/build-docs.mjs --only=a,b      render only these elements (pages are always rewritten)
//   node tools/build-docs.mjs --no-render     only rewrite the pages and docs/catalogo.json
//   node tools/build-docs.mjs --art           also render the reference images in docs/media
//   node tools/build-docs.mjs --art-only      only the reference images
//   node tools/build-docs.mjs --concurrency=3 renders in parallel (default 2)
//
// Output:
//   docs/catalogo.json              metadata of every element (for people, Claude and the site)
//   docs/previews/<id>.jpg          the element at its stillFrame in 16:9, 9:16 and 1:1
//   docs/previews/<id>.sec.jpg      5 moments of the element in 16:9
//   docs/previews/mini/<id>.jpg     small 16:9 thumbnail for the galleries
//   docs/elementos/*.md             one page per category plus the index
//   docs/media/*.png                palettes, formats, type and curves (with --art)
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const DOCS = path.join(ROOT, "docs");
const PREVIEWS = path.join(DOCS, "previews");
const MINI = path.join(PREVIEWS, "mini");
const PAGES = path.join(DOCS, "elementos");
const MEDIA = path.join(DOCS, "media");
const WORK = path.join(ROOT, "out", "docs");

const args = process.argv.slice(2);
const opt = Object.fromEntries(
  args.filter((a) => a.startsWith("--")).map((a) => {
    const [k, v] = a.slice(2).split("=");
    return [k, v ?? true];
  }),
);
const CONCURRENCY = Math.max(1, Number(opt.concurrency ?? 2));
const CHROME = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = process.env.REMOTION_CHROME ?? (fs.existsSync(CHROME) ? CHROME : null);
const chromiumOptions = { gl: "swangle" };

// Strip of formats: same height for every tile.
const STRIP_H = 432;
const STRIP_PRESETS = ["yt-1080p", "vertical-1080", "square"];
const GAP = 12;
const BG = "0x141414";
// Sequence: 5 tiles of 16:9.
const SEQ_W = 384;
const SEQ_H = 216;

// ---------------------------------------------------------------------------------------------
// 1. Catalog metadata: bundle the registry for Node and read ALL_ENTRIES.

async function loadCatalog() {
  fs.mkdirSync(WORK, { recursive: true });
  const outfile = path.join(WORK, "registry.mjs");
  await build({
    entryPoints: [path.join(ROOT, "src/registry/index.ts")],
    bundle: true,
    platform: "node",
    format: "esm",
    outfile,
    packages: "external",
    jsx: "automatic",
    logLevel: "error",
    loader: { ".png": "empty", ".jpg": "empty", ".woff2": "empty", ".wav": "empty", ".mp3": "empty" },
  });
  const mod = await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`);
  return { entries: mod.ALL_ENTRIES, categories: mod.CATEGORIES, categoryIds: mod.CATEGORY_IDS };
}

/** Finds the file that declares each id and the names it exports. */
function findSources() {
  const out = new Map();
  const walk = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const file = path.join(dir, name);
      if (fs.statSync(file).isDirectory()) walk(file);
      else if (/\.tsx?$/.test(name) && name !== "index.ts") {
        const text = fs.readFileSync(file, "utf8");
        const exportsList = [...text.matchAll(/export\s+(?:function|const|class)\s+([A-Za-z0-9_]+)/g)].map((m) => m[1]);
        for (const m of text.matchAll(/\bid:\s*["'`]([a-z0-9-]+)["'`]/g)) {
          if (!out.has(m[1])) out.set(m[1], { file: path.relative(ROOT, file), exports: exportsList });
        }
      }
    }
  };
  walk(path.join(ROOT, "src/elements"));
  return out;
}

// ---------------------------------------------------------------------------------------------
// 2. Previews.

function sequenceFrames(entry) {
  const d = entry.durationInFrames;
  const clamp = (f) => Math.max(0, Math.min(d - 1, Math.round(f)));
  if (Array.isArray(entry.timeline) && entry.timeline.length > 0) return entry.timeline.map(clamp);
  if (entry.category === "transitions") {
    const s = entry.stillFrame;
    return [s - 12, s - 6, s, s + 6, s + 12].map(clamp);
  }
  return [0.12, 0.3, 0.5, 0.7, 0.88].map((f) => clamp(f * d));
}

function ffmpeg(argv) {
  execFileSync("ffmpeg", ["-y", "-v", "error", ...argv], { stdio: ["ignore", "ignore", "inherit"] });
}

/** Lays tiles of known sizes on a dark canvas, left to right. */
function composeRow(files, sizes, output, quality = 3) {
  const width = sizes.reduce((s, [w]) => s + w, 0) + GAP * (sizes.length + 1);
  const height = Math.max(...sizes.map(([, h]) => h)) + GAP * 2;
  const inputs = files.flatMap((f) => ["-i", f]);
  let chain = `color=c=${BG}:s=${width}x${height}:d=1[c0]`;
  let x = GAP;
  files.forEach((_, i) => {
    const [w, h] = sizes[i];
    const y = Math.round((height - h) / 2);
    chain += `;[c${i}][${i}:v]overlay=${x}:${y}[c${i + 1}]`;
    x += w + GAP;
  });
  ffmpeg([...inputs, "-filter_complex", chain, "-map", `[c${files.length}]`, "-frames:v", "1", "-q:v", String(quality), output]);
}

async function renderPreviews(entries, { serveUrl, browser }) {
  const jobs = [];
  for (const entry of entries) {
    const dir = path.join(WORK, entry.id);
    fs.mkdirSync(dir, { recursive: true });
    const strip = STRIP_PRESETS.map((preset) => ({
      entry,
      preset,
      frame: Math.min(entry.durationInFrames - 1, entry.stillFrame),
      height: STRIP_H,
      output: path.join(dir, `strip-${preset}.jpg`),
    }));
    const seq = sequenceFrames(entry).map((frame, i) => ({
      entry,
      preset: "yt-1080p",
      frame,
      height: SEQ_H,
      output: path.join(dir, `seq-${i}.jpg`),
    }));
    jobs.push(...strip, ...seq);
  }

  const compositions = new Map();
  const getComposition = async (id, preset, inputProps) => {
    const key = `${id}|${preset}`;
    if (!compositions.has(key)) {
      compositions.set(
        key,
        selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: "error" }),
      );
    }
    return compositions.get(key);
  };

  let done = 0;
  const failed = new Set();
  const queue = [...jobs];
  const worker = async () => {
    while (queue.length > 0) {
      const job = queue.shift();
      if (failed.has(job.entry.id)) continue;
      const inputProps = { preset: job.preset };
      try {
        const composition = await getComposition(job.entry.id, job.preset, inputProps);
        await renderStill({
          composition,
          serveUrl,
          output: job.output,
          frame: job.frame,
          inputProps,
          imageFormat: "jpeg",
          jpegQuality: 88,
          scale: job.height / composition.height,
          puppeteerInstance: browser,
          browserExecutable,
          chromiumOptions,
          logLevel: "error",
        });
      } catch (err) {
        failed.add(job.entry.id);
        console.error(`✗ ${job.entry.id} (${job.preset} @${job.frame}): ${String(err.message ?? err).split("\n")[0]}`);
      }
      done++;
      if (done % 20 === 0 || done === jobs.length) console.log(`  ${done}/${jobs.length} cuadros`);
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  fs.mkdirSync(MINI, { recursive: true });
  for (const entry of entries) {
    if (failed.has(entry.id)) continue;
    const dir = path.join(WORK, entry.id);
    const stripFiles = STRIP_PRESETS.map((p) => path.join(dir, `strip-${p}.jpg`));
    const stripSizes = [
      [768, 432],
      [243, 432],
      [432, 432],
    ];
    composeRow(stripFiles, stripSizes, path.join(PREVIEWS, `${entry.id}.jpg`));
    const seqFiles = [0, 1, 2, 3, 4].map((i) => path.join(dir, `seq-${i}.jpg`));
    composeRow(seqFiles, seqFiles.map(() => [SEQ_W, SEQ_H]), path.join(PREVIEWS, `${entry.id}.sec.jpg`));
    ffmpeg(["-i", stripFiles[0], "-vf", "scale=480:270:flags=lanczos", "-q:v", "3", path.join(MINI, `${entry.id}.jpg`)]);
  }
  return failed;
}

/** README hero: a grid of thumbnails. */
function buildCollage(entries) {
  const picks = [];
  const perCategory = new Map();
  for (const e of entries) {
    if (!fs.existsSync(path.join(MINI, `${e.id}.jpg`))) continue;
    const list = perCategory.get(e.category) ?? [];
    list.push(e);
    perCategory.set(e.category, list);
  }
  // Round-robin over categories so the hero shows a bit of everything.
  let round = 0;
  while (picks.length < 12) {
    let added = false;
    for (const list of perCategory.values()) {
      if (list[round] && picks.length < 12) {
        picks.push(list[round]);
        added = true;
      }
    }
    if (!added) break;
    round++;
  }
  if (picks.length < 4) return;
  const cols = 4;
  const rows = Math.floor(picks.length / cols);
  const used = picks.slice(0, rows * cols);
  const w = 480;
  const h = 270;
  const g = 8;
  const W = cols * w + (cols + 1) * g;
  const H = rows * h + (rows + 1) * g;
  const inputs = used.flatMap((e) => ["-i", path.join(MINI, `${e.id}.jpg`)]);
  let chain = `color=c=${BG}:s=${W}x${H}:d=1[c0]`;
  used.forEach((_, i) => {
    const x = g + (i % cols) * (w + g);
    const y = g + Math.floor(i / cols) * (h + g);
    chain += `;[c${i}][${i}:v]overlay=${x}:${y}[c${i + 1}]`;
  });
  fs.mkdirSync(MEDIA, { recursive: true });
  ffmpeg([...inputs, "-filter_complex", chain, "-map", `[c${used.length}]`, "-frames:v", "1", "-q:v", "3", path.join(MEDIA, "collage.jpg")]);
}

/** Reference images of the system (palettes, formats, type, curves). */
async function renderArt({ serveUrl, browser }) {
  fs.mkdirSync(MEDIA, { recursive: true });
  const ids = ["doc-hero", "doc-palettes", "doc-presets", "doc-type", "doc-curves"];
  for (const id of ids) {
    try {
      const composition = await selectComposition({ serveUrl, id, inputProps: {}, puppeteerInstance: browser, browserExecutable, chromiumOptions, logLevel: "error" });
      await renderStill({
        composition,
        serveUrl,
        output: path.join(MEDIA, `${id.replace("doc-", "")}.png`),
        frame: composition.durationInFrames - 1,
        imageFormat: "png",
        puppeteerInstance: browser,
        browserExecutable,
        chromiumOptions,
        logLevel: "error",
      });
      console.log(`  ${id} ✓`);
    } catch (err) {
      console.error(`✗ ${id}: ${String(err.message ?? err).split("\n")[0]}`);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// 3. Pages.

const esNum = (n) => String(Math.round(n * 10) / 10).replace(".", ",");
const seconds = (frames) => `${esNum(frames / 30)} s`;
const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");

function formatValue(v) {
  if (typeof v === "string") return `\`"${v}"\``;
  if (typeof v === "number" || typeof v === "boolean") return `\`${v}\``;
  if (v === null || v === undefined) return "—";
  let json = JSON.stringify(v);
  if (json.length > 64) json = `${json.slice(0, 61)}…`;
  return `\`${json}\``;
}

function exampleOverride(entry) {
  for (const [k, v] of Object.entries(entry.defaultProps ?? {})) {
    if (typeof v === "string" && v.length > 0 && v.length < 40) return { [k]: v };
  }
  return null;
}

function claudePrompt(entry) {
  const override = exampleOverride(entry);
  const what = override ? `, con \`${Object.keys(override)[0]}\` = "${Object.values(override)[0]}"` : "";
  const palette = entry.palette ?? "amarillo-negro";
  if (entry.category === "recipes") {
    return `Armá mi video con la receta **${entry.title}** (\`${entry.id}\`) de Clapy${what}, con mis archivos de \`public/media\` en lugar de los ejemplos. Formato vertical 1080 y paleta \`${palette}\`.`;
  }
  const where =
    entry.category === "intros"
      ? "al principio del video"
      : entry.category === "outros"
        ? "al final del video"
        : entry.category === "transitions"
          ? "entre la escena 1 y la 2"
          : entry.category === "backgrounds"
            ? "de fondo en todo el video"
            : entry.category === "fx"
              ? "sobre toda mi toma de cámara"
              : entry.category === "kinetic"
                ? "como escena después de la intro"
                : "en el segundo 5";
  return `Sumá **${entry.title}** (\`${entry.id}\`) de Clapy ${where}${what}. Formato vertical 1080 y paleta \`${palette}\`.`;
}

function entrySection(entry, source) {
  const lines = [];
  lines.push(`<a id="${entry.id}"></a>`, "", `### ${entry.title}`, "");
  const meta = [`\`${entry.id}\``, seconds(entry.durationInFrames), `paleta de muestra \`${entry.palette ?? "amarillo-negro"}\``];
  if (entry.sounds?.length) meta.push(`sonido: ${entry.sounds.join(", ")}`);
  lines.push(meta.join(" · "), "");
  if (fs.existsSync(path.join(PREVIEWS, `${entry.id}.jpg`))) {
    lines.push(`![${entry.title} en 16:9, 9:16 y 1:1](../previews/${entry.id}.jpg)`, "");
  }
  lines.push(entry.description, "");
  if (fs.existsSync(path.join(PREVIEWS, `${entry.id}.sec.jpg`))) {
    lines.push(`![Secuencia de ${entry.title}](../previews/${entry.id}.sec.jpg)`, "");
  }

  const props = Object.entries(entry.defaultProps ?? {});
  if (props.length > 0) {
    lines.push("| Prop | Por defecto | Qué hace |", "| --- | --- | --- |");
    for (const [k, v] of props) lines.push(`| \`${k}\` | ${cell(formatValue(v))} | ${cell(entry.propsDoc?.[k] ?? "")} |`);
    lines.push("");
  }
  if (entry.tips?.length) {
    lines.push("**Consejos**", "");
    for (const t of entry.tips) lines.push(`- ${t}`);
    lines.push("");
  }
  if (source) {
    const exp = source.exports.length ? ` · exporta ${source.exports.map((e) => `\`${e}\``).join(", ")}` : "";
    lines.push(`**Código:** [\`${source.file}\`](../../${source.file})${exp}`, "");
  }
  const override = exampleOverride(entry);
  const props1 = { preset: "vertical-1080", palette: entry.palette ?? "amarillo-negro", ...(override ? { props: override } : {}) };
  lines.push(
    "```bash",
    `npx remotion render src/index.ts ${entry.id} out/${entry.id}.mp4 --props='${JSON.stringify(props1)}'`,
    "```",
    "",
    `> **Pedíselo a Claude:** ${claudePrompt(entry)}`,
    "",
  );
  return lines.join("\n");
}

function writePages({ entries, categories, categoryIds }, sources) {
  fs.mkdirSync(PAGES, { recursive: true });
  const header = "<!-- Generado por `npm run docs` (tools/build-docs.mjs). No lo edites a mano. -->";
  const used = categoryIds.filter((c) => entries.some((e) => e.category === c));

  for (const cat of used) {
    const list = entries.filter((e) => e.category === cat);
    const lines = [header, "", `# ${categories[cat].label}`, "", categories[cat].description, ""];
    lines.push(`[← Catálogo](README.md) · ${list.length} ${list.length === 1 ? "elemento" : "elementos"} · cada vista previa muestra 16:9, 9:16 y 1:1`, "");
    lines.push("| Elemento | id | Duración | Sonido |", "| --- | --- | --- | --- |");
    for (const e of list) {
      lines.push(`| [${cell(e.title)}](#${e.id}) | \`${e.id}\` | ${seconds(e.durationInFrames)} | ${e.sounds?.length ? e.sounds.join(", ") : "—"} |`);
    }
    lines.push("", "---", "");
    for (const e of list) lines.push(entrySection(e, sources.get(e.id)), "---", "");
    fs.writeFileSync(path.join(PAGES, `${cat}.md`), `${lines.join("\n").trimEnd()}\n`);
  }

  const idx = [header, "", "# Catálogo de elementos", ""];
  idx.push(
    `**${entries.length} elementos** en ${used.length} categorías. Todos se adaptan a los 12 formatos (de 720p a 4K, horizontal, vertical, cuadrado, 4:5, 21:9…) y a todas las paletas.`,
    "",
    "| Categoría | Elementos | Qué hay |",
    "| --- | --- | --- |",
  );
  for (const cat of used) {
    const n = entries.filter((e) => e.category === cat).length;
    idx.push(`| [${categories[cat].label}](${cat}.md) | ${n} | ${cell(categories[cat].description)} |`);
  }
  idx.push("");
  for (const cat of used) {
    const list = entries.filter((e) => e.category === cat);
    idx.push(`## ${categories[cat].label}`, "", "<table>");
    for (let i = 0; i < list.length; i += 3) {
      idx.push("<tr>");
      for (const e of list.slice(i, i + 3)) {
        const img = fs.existsSync(path.join(MINI, `${e.id}.jpg`)) ? `<img src="../previews/mini/${e.id}.jpg" width="260" alt="${e.title}"><br>` : "";
        idx.push(`<td valign="top"><a href="${cat}.md#${e.id}">${img}<b>${e.title}</b></a><br><code>${e.id}</code></td>`);
      }
      idx.push("</tr>");
    }
    idx.push("</table>", "");
  }
  fs.writeFileSync(path.join(PAGES, "README.md"), `${idx.join("\n").trimEnd()}\n`);
}

/** Rewrites the block between <!-- catalogo:inicio --> and <!-- catalogo:fin --> in README.md. */
function updateReadme({ entries, categories, categoryIds }) {
  const file = path.join(ROOT, "README.md");
  if (!fs.existsSync(file)) return;
  const text = fs.readFileSync(file, "utf8");
  const start = "<!-- catalogo:inicio -->";
  const end = "<!-- catalogo:fin -->";
  const a = text.indexOf(start);
  const b = text.indexOf(end);
  if (a < 0 || b < a) return;
  const used = categoryIds.filter((c) => entries.some((e) => e.category === c));
  const lines = [""];
  if (fs.existsSync(path.join(MEDIA, "collage.jpg"))) lines.push("![Algunos elementos de Clapy](docs/media/collage.jpg)", "");
  lines.push("| Categoría | Elementos | Algunos |", "| --- | --- | --- |");
  for (const cat of used) {
    const list = entries.filter((e) => e.category === cat);
    const some = list
      .slice(0, 4)
      .map((e) => `[${e.title}](docs/elementos/${cat}.md#${e.id})`)
      .join(" · ");
    lines.push(`| [${categories[cat].label}](docs/elementos/${cat}.md) | ${list.length} | ${some}${list.length > 4 ? " …" : ""} |`);
  }
  lines.push(`| **Total** | **${entries.length}** | [Ver el catálogo completo](docs/elementos/README.md) |`, "");
  fs.writeFileSync(file, text.slice(0, a + start.length) + lines.join("\n") + text.slice(b));
}

function writeCatalogJson({ entries, categories, categoryIds }, sources) {
  const data = {
    generado: "npm run docs",
    categorias: categoryIds.map((id) => ({ id, ...categories[id] })),
    elementos: entries.map((e) => ({
      id: e.id,
      categoria: e.category,
      titulo: e.title,
      descripcion: e.description,
      duracion: e.durationInFrames,
      cuadroRepresentativo: e.stillFrame,
      paleta: e.palette ?? "amarillo-negro",
      sonidos: e.sounds ?? [],
      tags: e.tags ?? [],
      props: Object.fromEntries(
        Object.entries(e.defaultProps ?? {}).map(([k, v]) => [k, { porDefecto: v, descripcion: e.propsDoc?.[k] ?? "" }]),
      ),
      consejos: e.tips ?? [],
      codigo: sources.get(e.id)?.file ?? null,
      exporta: sources.get(e.id)?.exports ?? [],
      vistaPrevia: `docs/previews/${e.id}.jpg`,
    })),
  };
  fs.writeFileSync(path.join(DOCS, "catalogo.json"), `${JSON.stringify(data, null, 2)}\n`);
}

// ---------------------------------------------------------------------------------------------

if (opt["art-only"]) {
  // Only the reference images in docs/media (no catalog needed).
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts") });
  const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions, logLevel: "error" });
  try {
    await renderArt({ serveUrl, browser });
  } finally {
    await browser.close({ silent: true });
  }
  process.exit(0);
}

const catalog = await loadCatalog();
const sources = findSources();
console.log(`Catálogo: ${catalog.entries.length} elementos`);
fs.mkdirSync(PREVIEWS, { recursive: true });

const needsBrowser = !opt["no-render"] || opt.art;
if (needsBrowser) {
  let targets = [];
  if (!opt["no-render"]) {
    targets = catalog.entries;
    if (opt.only) {
      const only = new Set(String(opt.only).split(","));
      targets = targets.filter((e) => only.has(e.id));
    }
    if (opt.missing) {
      targets = targets.filter(
        (e) => !fs.existsSync(path.join(PREVIEWS, `${e.id}.jpg`)) || !fs.existsSync(path.join(PREVIEWS, `${e.id}.sec.jpg`)),
      );
    }
  }
  console.log("Empaquetando…");
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts") });
  const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions, logLevel: "error" });
  try {
    if (targets.length > 0) {
      console.log(`Renderizando ${targets.length} elementos…`);
      const failed = await renderPreviews(targets, { serveUrl, browser });
      if (failed.size > 0) console.error(`Fallaron: ${[...failed].join(", ")}`);
    }
    if (opt.art) {
      console.log("Imágenes de referencia…");
      await renderArt({ serveUrl, browser });
    }
  } finally {
    await browser.close({ silent: true });
  }
}

buildCollage(catalog.entries);
// The README shows one element in the three shapes: the end card, whose layout changes the most.
{
  const pick = ["outro-end-card", "intro-kinetic-gate", "ov-tag"].find((id) => fs.existsSync(path.join(PREVIEWS, `${id}.jpg`)));
  if (pick) {
    fs.mkdirSync(MEDIA, { recursive: true });
    fs.copyFileSync(path.join(PREVIEWS, `${pick}.jpg`), path.join(MEDIA, "ejemplo-formatos.jpg"));
  }
}
writePages(catalog, sources);
writeCatalogJson(catalog, sources);
updateReadme(catalog);
console.log("Listo: docs/elementos, docs/previews y docs/catalogo.json");
