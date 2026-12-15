import type { ComponentType } from "react";
import type { PaletteId } from "../system/palettes";
import type { SfxName } from "../system/sfx";

export const CATEGORY_IDS = [
  "intros",
  "transitions",
  "text",
  "kinetic",
  "overlays",
  "frames",
  "fx",
  "backgrounds",
  "motion",
  "audio",
  "outros",
  "recipes",
] as const;

export type Category = (typeof CATEGORY_IDS)[number];

export const CATEGORIES: Record<Category, { label: string; description: string }> = {
  intros: { label: "Intros", description: "Aperturas: nombres, logos y títulos que se arman en los primeros segundos." },
  transitions: { label: "Transiciones", description: "Pases de una escena a otra, a pantalla completa y con sonido." },
  text: { label: "Texto animado", description: "Tipografía en movimiento: palabras, números, citas, marquesinas y subtítulos." },
  kinetic: {
    label: "Tipografía cinética",
    description: "Texto que se mueve con ritmo: palabras que golpean, giran, se estiran y arman composiciones a pantalla completa.",
  },
  overlays: { label: "Overlays", description: "Lo que va encima del video: lower thirds, avisos, tarjetas, señaladores y barras." },
  frames: { label: "Marcos y layouts", description: "Cómo mostrar grabaciones: dispositivos, pantalla partida, cámara en burbuja, recortes." },
  fx: {
    label: "Efectos y looks",
    description: "Capas que se aplican sobre cualquier toma: grano, destellos, duotono, temblor de cámara, VHS y más.",
  },
  backgrounds: { label: "Fondos", description: "Fondos animados que funcionan detrás de cualquier cosa." },
  motion: { label: "Motion graphics", description: "Formas, líneas, íconos y partículas para acentuar momentos." },
  audio: { label: "Audio visual", description: "Gráficos que reaccionan al sonido: ondas, barras y anillos." },
  outros: { label: "Cierres", description: "Finales: firmas, tarjetas de cierre, llamados a la acción y créditos." },
  recipes: { label: "Recetas", description: "Videos completos de ejemplo que combinan varios elementos." },
};

export type Entry<P extends Record<string, unknown> = Record<string, unknown>> = {
  /** Composition id: lowercase, words joined by hyphens, starting with the category prefix. */
  id: string;
  category: Category;
  /** Spanish name shown in the docs. */
  title: string;
  /** One or two Spanish sentences: what it is and when to use it. */
  description: string;
  component: ComponentType<P>;
  defaultProps: P;
  /** Spanish description of every prop in defaultProps. */
  propsDoc: { [K in keyof P]?: string };
  /** Length of the showcase at 30 fps. */
  durationInFrames: number;
  /** The most representative frame, used for the docs previews. */
  stillFrame: number;
  /**
   * Optional: the 5 frames shown in the docs sequence strip. By default they are spread over the
   * whole showcase (and, for transitions, around `stillFrame`).
   */
  timeline?: number[];
  /** Palette for the docs previews (default amarillo-negro). */
  palette?: PaletteId;
  /** Sound effects the element plays, if any. */
  sounds?: SfxName[];
  tags?: string[];
  /** Spanish usage tips for the docs: when to use it, what it combines with, what to avoid. */
  tips?: string[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyEntry = Entry<any>;

/** Typed helper to declare an entry. */
export function defineEntry<P extends Record<string, unknown>>(entry: Entry<P>): Entry<P> {
  return entry;
}
