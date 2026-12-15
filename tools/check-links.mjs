// Checks the relative links of every Markdown file: the file must exist and, for links to
// docs/elementos/<category>.md#<id>, the element must exist in docs/catalogo.json.
//   node tools/check-links.mjs
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/catalogo.json"), "utf8"));
const ids = new Set(catalog.elementos.map((e) => e.id));

const files = [];
const walk = (dir) => {
  for (const name of fs.readdirSync(dir)) {
    if (name === "node_modules" || name === "out" || name.startsWith(".git") || name === "dist") continue;
    const file = path.join(dir, name);
    if (fs.statSync(file).isDirectory()) walk(file);
    else if (name.endsWith(".md")) files.push(file);
  }
};
walk(ROOT);

let broken = 0;
for (const file of files) {
  // Code blocks and inline code hold examples, not links.
  const text = fs.readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  const links = [...text.matchAll(/\]\(([^)\s]+)\)|href="([^"]+)"|src="([^"]+)"/g)].map((m) => m[1] ?? m[2] ?? m[3]);
  for (const link of links) {
    if (/^(https?:|mailto:|#)/.test(link)) continue;
    const [target, anchor] = link.split("#");
    const abs = path.resolve(path.dirname(file), decodeURIComponent(target));
    if (!fs.existsSync(abs)) {
      console.log(`${path.relative(ROOT, file)}: no existe ${link}`);
      broken++;
      continue;
    }
    if (anchor && abs.includes(`${path.sep}elementos${path.sep}`) && /^[a-z]+-/.test(anchor) && !ids.has(anchor)) {
      console.log(`${path.relative(ROOT, file)}: no hay un elemento "${anchor}" (${link})`);
      broken++;
    }
  }
}
console.log(broken === 0 ? `Links OK en ${files.length} archivos.` : `${broken} links rotos.`);
process.exit(broken === 0 ? 0 : 1);
