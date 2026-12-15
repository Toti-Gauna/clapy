/**
 * Palettes. "Dúo" palettes are binary: exactly two colors (paper = background, ink = figure),
 * like yellow on black. "Multi" palettes add a list of accents for effects that cycle colors.
 *
 * Elements never hardcode colors: they use `palette.paper`, `palette.ink`, `accentAt()` and
 * `pairAt()`, so every element works in every palette (and inverted).
 */
export const PALETTE_IDS = [
  "amarillo-negro",
  "blanco-negro",
  "rojo-negro",
  "azul-blanco",
  "lima-negro",
  "naranja-tinta",
  "rosa-negro",
  "menta-tinta",
  "violeta-crema",
  "crema-tinta",
  "cian-negro",
  "aura",
  "cinetica",
  "neon",
] as const;

export type PaletteId = (typeof PALETTE_IDS)[number];

export type Palette = {
  id: PaletteId;
  label: string;
  kind: "duo" | "multi";
  /** Background. */
  paper: string;
  /** Main figure color: text, shapes, lines. */
  ink: string;
  /** Effect colors. In a dúo palette it is just `[ink]`. */
  accents: string[];
  inverted: boolean;
};

const duo = (id: PaletteId, label: string, paper: string, ink: string): Palette => ({
  id,
  label,
  kind: "duo",
  paper,
  ink,
  accents: [ink],
  inverted: false,
});

const multi = (id: PaletteId, label: string, paper: string, ink: string, accents: string[]): Palette => ({
  id,
  label,
  kind: "multi",
  paper,
  ink,
  accents,
  inverted: false,
});

export const PALETTES: Record<PaletteId, Palette> = {
  "amarillo-negro": duo("amarillo-negro", "Amarillo y negro", "#0B0B0B", "#FFD400"),
  "blanco-negro": duo("blanco-negro", "Blanco y negro", "#0A0A0A", "#F4F1EA"),
  "rojo-negro": duo("rojo-negro", "Rojo y negro", "#0A0A0A", "#FF2E2E"),
  "azul-blanco": duo("azul-blanco", "Azul y blanco", "#1D3BFF", "#F5F5F2"),
  "lima-negro": duo("lima-negro", "Lima y negro", "#0B0B0B", "#C6FF1A"),
  "naranja-tinta": duo("naranja-tinta", "Naranja y tinta", "#111114", "#FF5A1F"),
  "rosa-negro": duo("rosa-negro", "Rosa y negro", "#0B0B0B", "#FF3D9A"),
  "menta-tinta": duo("menta-tinta", "Menta y tinta", "#06201B", "#3DFFC5"),
  "violeta-crema": duo("violeta-crema", "Violeta y crema", "#3014FF", "#F3EFE6"),
  "crema-tinta": duo("crema-tinta", "Crema y tinta (editorial)", "#EFEAE0", "#141414"),
  "cian-negro": duo("cian-negro", "Cian y negro", "#0A0A0A", "#00E5FF"),
  aura: multi("aura", "Aura", "#07070F", "#F5F5FA", ["#00DDB3", "#22D3EE", "#7B5CFF", "#FF5A36", "#FBBF24"]),
  cinetica: multi("cinetica", "Cinética", "#05051A", "#F4F1EA", [
    "#FF5A36",
    "#FFC43D",
    "#2B50FF",
    "#5AD1FF",
    "#3DDC97",
    "#FF5FA2",
  ]),
  neon: multi("neon", "Neón", "#0A0014", "#FFFFFF", ["#FF2BD6", "#00F0FF", "#B6FF00", "#FFE500"]),
};

export function getPalette(id: string = "amarillo-negro", invert = false): Palette {
  const base = PALETTES[id as PaletteId] ?? PALETTES["amarillo-negro"];
  if (!invert) return base;
  if (base.kind === "duo") {
    return { ...base, paper: base.ink, ink: base.paper, accents: [base.paper], inverted: true };
  }
  return { ...base, paper: base.ink, ink: base.paper, inverted: true };
}

/** Accent number `i` (wraps around; negative numbers work too). */
export function accentAt(p: Palette, i: number): string {
  const n = p.accents.length;
  return p.accents[((i % n) + n) % n];
}

/**
 * Alternating background/figure pairs for wipes, blocks and color cycles.
 * In a dúo palette it flips ink/paper; in a multi palette it walks the accents.
 */
export function pairAt(p: Palette, i: number): { bg: string; fg: string } {
  if (p.kind === "duo") {
    return i % 2 === 0 ? { bg: p.ink, fg: p.paper } : { bg: p.paper, fg: p.ink };
  }
  const bg = accentAt(p, i);
  return { bg, fg: onColor(p, bg) };
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio between two colors: 1 (same) to 21 (black on white). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The palette color (paper or ink) that reads best on top of `bg`: the one with the higher
 * contrast ratio. On mid-tone accents (orange, pink) that is usually the dark one.
 */
export function onColor(p: Palette, bg: string): string {
  return contrastRatio(bg, p.paper) > contrastRatio(bg, p.ink) ? p.paper : p.ink;
}

/** `#rrggbb` + opacity → `rgba(...)`. */
export function alpha(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, a))})`;
}
