/**
 * Every output size Clapy supports. Elements never hardcode pixels: they read the size and the
 * safe area of the current preset through `useClapy()`, so the same element works in all of them.
 *
 * Safe areas are fractions of the frame (0.1 = 10 %). Keep text and key graphics inside them:
 * outside they can be covered by platform UI (TikTok/Reels buttons, YouTube progress bar, etc.).
 */
export type SafeArea = { top: number; right: number; bottom: number; left: number };

export const PRESET_IDS = [
  "yt-720p",
  "yt-1080p",
  "yt-1440p",
  "yt-4k",
  "vertical-720",
  "vertical-1080",
  "vertical-4k",
  "square",
  "portrait-4x5",
  "classic-4x3",
  "ultrawide-21x9",
  "pin-2x3",
] as const;

export type PresetId = (typeof PRESET_IDS)[number];

export type Preset = {
  id: PresetId;
  label: string;
  width: number;
  height: number;
  ratio: string;
  platforms: string[];
  safe: SafeArea;
  note: string;
};

const WIDE: SafeArea = { top: 0.06, right: 0.05, bottom: 0.06, left: 0.05 };
const VERTICAL: SafeArea = { top: 0.12, right: 0.14, bottom: 0.2, left: 0.06 };
const even = (n: number): SafeArea => ({ top: n, right: n, bottom: n, left: n });

export const PRESETS: Record<PresetId, Preset> = {
  "yt-720p": {
    id: "yt-720p",
    label: "Horizontal 720p",
    width: 1280,
    height: 720,
    ratio: "16:9",
    platforms: ["YouTube", "Web", "LinkedIn", "X"],
    safe: WIDE,
    note: "Liviano para borradores y web.",
  },
  "yt-1080p": {
    id: "yt-1080p",
    label: "Horizontal Full HD",
    width: 1920,
    height: 1080,
    ratio: "16:9",
    platforms: ["YouTube", "Web", "LinkedIn", "X", "Presentaciones"],
    safe: WIDE,
    note: "El formato por defecto.",
  },
  "yt-1440p": {
    id: "yt-1440p",
    label: "Horizontal 2K",
    width: 2560,
    height: 1440,
    ratio: "16:9",
    platforms: ["YouTube"],
    safe: WIDE,
    note: "Más nitidez en YouTube.",
  },
  "yt-4k": {
    id: "yt-4k",
    label: "Horizontal 4K",
    width: 3840,
    height: 2160,
    ratio: "16:9",
    platforms: ["YouTube", "TV", "Cine"],
    safe: WIDE,
    note: "Máxima calidad; el render tarda unas 4 veces más que Full HD.",
  },
  "vertical-720": {
    id: "vertical-720",
    label: "Vertical 720p",
    width: 720,
    height: 1280,
    ratio: "9:16",
    platforms: ["TikTok", "Reels", "Shorts", "Stories"],
    safe: VERTICAL,
    note: "Borradores verticales.",
  },
  "vertical-1080": {
    id: "vertical-1080",
    label: "Vertical Full HD",
    width: 1080,
    height: 1920,
    ratio: "9:16",
    platforms: ["TikTok", "Reels", "Shorts", "Stories"],
    safe: VERTICAL,
    note: "Abajo y a la derecha van los botones de la app: dejalos libres.",
  },
  "vertical-4k": {
    id: "vertical-4k",
    label: "Vertical 4K",
    width: 2160,
    height: 3840,
    ratio: "9:16",
    platforms: ["TikTok", "Reels", "Shorts"],
    safe: VERTICAL,
    note: "Vertical de máxima calidad.",
  },
  square: {
    id: "square",
    label: "Cuadrado",
    width: 1080,
    height: 1080,
    ratio: "1:1",
    platforms: ["Instagram", "LinkedIn", "X", "Facebook"],
    safe: even(0.06),
    note: "Feeds y anuncios.",
  },
  "portrait-4x5": {
    id: "portrait-4x5",
    label: "Retrato 4:5",
    width: 1080,
    height: 1350,
    ratio: "4:5",
    platforms: ["Instagram", "Facebook"],
    safe: { top: 0.06, right: 0.06, bottom: 0.08, left: 0.06 },
    note: "El que más ocupa en el feed de Instagram.",
  },
  "classic-4x3": {
    id: "classic-4x3",
    label: "Clásico 4:3",
    width: 1440,
    height: 1080,
    ratio: "4:3",
    platforms: ["Presentaciones", "TV clásica"],
    safe: even(0.06),
    note: "Pantallas y proyectores viejos.",
  },
  "ultrawide-21x9": {
    id: "ultrawide-21x9",
    label: "Cine 21:9",
    width: 2560,
    height: 1080,
    ratio: "21:9",
    platforms: ["Cine", "Monitores ultrawide", "Banners"],
    safe: { top: 0.06, right: 0.08, bottom: 0.06, left: 0.08 },
    note: "Look cinematográfico.",
  },
  "pin-2x3": {
    id: "pin-2x3",
    label: "Pinterest 2:3",
    width: 1000,
    height: 1500,
    ratio: "2:3",
    platforms: ["Pinterest"],
    safe: { top: 0.07, right: 0.07, bottom: 0.12, left: 0.07 },
    note: "Pines de video.",
  },
};

/** The three shapes every element is checked in and shown with in the docs. */
export const DOC_PRESETS: PresetId[] = ["yt-1080p", "vertical-1080", "square"];

/** The preset whose aspect ratio is closest to a given size (for use outside a ClapyProvider). */
export function closestPreset(width: number, height: number): PresetId {
  const target = width / height;
  let best: PresetId = "yt-1080p";
  let bestDiff = Infinity;
  for (const id of PRESET_IDS) {
    const p = PRESETS[id];
    const diff = Math.abs(Math.log(p.width / p.height / target)) + Math.abs(p.width - width) / 1e6;
    if (diff < bestDiff) {
      best = id;
      bestDiff = diff;
    }
  }
  return best;
}
