import catalog from "../../docs/catalogo.json";
import { ALL_ENTRIES, CATEGORIES, CATEGORY_IDS, type AnyEntry, type Category } from "../../src/registry";
import { PALETTE_IDS, PALETTES, type PaletteId } from "../../src/system/palettes";
import { PRESET_IDS, PRESETS, type PresetId } from "../../src/system/presets";
import { SFX_NAMES } from "../../src/system/sfx";

export { ALL_ENTRIES, CATEGORIES, CATEGORY_IDS, PALETTE_IDS, PALETTES, PRESET_IDS, PRESETS, SFX_NAMES };
export type { AnyEntry, Category, PaletteId, PresetId };

export const REPO = "https://github.com/Toti-Gauna/clapy";
export const blobUrl = (file: string) => `${REPO}/blob/main/${file}`;

/** Source file of each element (from docs/catalogo.json, written by `npm run docs`). */
const SOURCES = new Map<string, string>(
  (catalog as { elementos: Array<{ id: string; codigo: string | null }> }).elementos
    .filter((e) => e.codigo)
    .map((e) => [e.id, e.codigo as string]),
);
export const sourceOf = (id: string) => SOURCES.get(id) ?? null;

/** Small 16:9 previews rendered by `npm run docs`. */
const MINI = import.meta.glob("../../docs/previews/mini/*.jpg", { eager: true, query: "?url", import: "default" }) as Record<
  string,
  string
>;
const THUMBS = new Map(Object.entries(MINI).map(([file, url]) => [file.split("/").pop()!.replace(".jpg", ""), url]));
export const thumbOf = (id: string) => THUMBS.get(id) ?? null;

export const CATEGORY_USED = CATEGORY_IDS.filter((c) => ALL_ENTRIES.some((e) => e.category === c));

/** Presets grouped by shape for the format picker. */
export const FORMAT_CHOICES: Array<{ id: PresetId; label: string }> = [
  { id: "yt-1080p", label: "16:9" },
  { id: "vertical-1080", label: "9:16" },
  { id: "square", label: "1:1" },
  { id: "portrait-4x5", label: "4:5" },
  { id: "pin-2x3", label: "2:3" },
  { id: "classic-4x3", label: "4:3" },
  { id: "ultrawide-21x9", label: "21:9" },
];

/**
 * Audio tags each Player keeps ready (Remotion's default is 5). Elements with many sound effects
 * mount more than 5 at once, and past the limit the Player stops with an error.
 */
export const MAX_AUDIO_TAGS = 24;

export const seconds = (frames: number) => `${String(Math.round((frames / 30) * 10) / 10).replace(".", ",")} s`;

/** Props that differ from the element's defaults (to keep commands short). */
export function changedProps(entry: AnyEntry, props: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (JSON.stringify(v) !== JSON.stringify(entry.defaultProps[k])) out[k] = v;
  }
  return out;
}

export function renderCommand(
  entry: AnyEntry,
  o: { preset: PresetId; palette: PaletteId; invert: boolean; props: Record<string, unknown> },
) {
  const changed = changedProps(entry, o.props);
  const json = {
    preset: o.preset,
    palette: o.palette,
    ...(o.invert ? { invert: true } : {}),
    ...(Object.keys(changed).length ? { props: changed } : {}),
  };
  return `npx remotion render src/index.ts ${entry.id} out/${entry.id}.mp4 --props='${JSON.stringify(json)}'`;
}

export function transparentCommand(entry: AnyEntry, o: { preset: PresetId; palette: PaletteId; invert: boolean }) {
  const json = { preset: o.preset, palette: o.palette, ...(o.invert ? { invert: true } : {}), transparent: true };
  return `npx remotion render src/index.ts ${entry.id} out/${entry.id}.mov --codec=prores --prores-profile=4444 --image-format=png --pixel-format=yuva444p10le --props='${JSON.stringify(json)}'`;
}

export function claudePrompt(
  entry: AnyEntry,
  o: { preset: PresetId; palette: PaletteId; invert: boolean; props: Record<string, unknown> },
) {
  const changed = changedProps(entry, o.props);
  const parts = Object.entries(changed).map(([k, v]) => `${k} = ${JSON.stringify(v)}`);
  const withProps = parts.length ? `, con ${parts.join(", ")}` : "";
  const format = `Formato ${o.preset} (${PRESETS[o.preset].width}×${PRESETS[o.preset].height}), paleta ${o.palette}${o.invert ? " invertida" : ""}.`;
  if (entry.category === "recipes") {
    return `Armá mi video con la receta ${entry.title} (${entry.id}) de Clapy${withProps}, con mis archivos de public/media en lugar de los ejemplos. ${format}`;
  }
  const where =
    entry.category === "intros"
      ? "al principio de mi video"
      : entry.category === "outros"
        ? "al final de mi video"
        : entry.category === "transitions"
          ? "entre las escenas de mi video"
          : entry.category === "backgrounds"
            ? "de fondo"
            : entry.category === "fx"
              ? "sobre mi toma de cámara"
              : entry.category === "kinetic"
                ? "como una escena de mi video"
                : "en mi video";
  return `Usá ${entry.title} (${entry.id}) de Clapy ${where}${withProps}. ${format}`;
}
