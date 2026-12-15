import { noise2D } from "@remotion/noise";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, useClapy } from "../../system";
import { BgTitle, clamp, glowBlend, Grain } from "./_shared";

export type AuraProps = {
  /** 0 to 1: how strong the color is. */
  intensity: number;
  /** Drift speed (1 = slow, 2 = twice as fast). */
  speed: number;
  /** Number of color blobs (2 to 8). */
  blobs: number;
  /** Grain opacity, 0 to 1 (0 = no grain). */
  grain: number;
  seed: number;
};

/**
 * Soft color blobs that drift forever (noise-driven, never repeats a seam), with film grain.
 * Multi palettes use their accents; dúo palettes use the ink at low alpha over the paper.
 */
export function Aura({ intensity = 0.6, speed = 1, blobs = 5, grain = 0.1, seed = 3 }: Partial<AuraProps>) {
  const frame = useCurrentFrame();
  const { width, height, vmax, fps, palette } = useClapy();
  const duo = palette.kind === "duo";
  const t = (frame / fps) * speed;
  const n = clamp(Math.round(blobs), 1, 8);
  const k = clamp(intensity, 0, 1);
  const peak = (duo ? 0.34 : 0.72) * k;
  const key = `aura-${seed}`;
  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper, overflow: "hidden", isolation: "isolate" }}>
      {Array.from({ length: n }, (_, i) => {
        const r = (name: string) => random(`${key}-${i}-${name}`);
        // Base positions on a loose ellipse around the center, so the blobs cover the frame.
        const angle = (i / n) * Math.PI * 2 + r("a") * 0.9;
        const reach = 0.18 + r("reach") * 0.2;
        const bx = 0.5 + Math.cos(angle) * reach * 1.25;
        const by = 0.5 + Math.sin(angle) * reach;
        // Slow organic drift + breathing size.
        const nx = noise2D(key, i * 7.31, t * 0.07);
        const ny = noise2D(key, i * 7.31 + 50, t * 0.07);
        const breathe = 1 + 0.14 * noise2D(key, i * 7.31 + 100, t * 0.1);
        const d = vmax * (0.55 + r("d") * 0.4) * breathe;
        const x = (bx + nx * 0.3) * width;
        const y = (by + ny * 0.3) * height;
        const color = duo ? palette.ink : accentAt(palette, i);
        // In dúo palettes alternate stronger and softer blobs so there is depth.
        const a = peak * (duo ? (i % 2 === 0 ? 1 : 0.55) : 0.8 + 0.2 * r("alpha"));
        const g = (f: number) => alpha(color, a * f);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: d,
              height: d,
              transform: `translate(${x - d / 2}px, ${y - d / 2}px)`,
              borderRadius: "50%",
              background: `radial-gradient(circle closest-side, ${g(1)} 0%, ${g(0.84)} 18%, ${g(0.55)} 38%, ${g(0.26)} 58%, ${g(0.08)} 78%, ${g(0)} 100%)`,
              mixBlendMode: glowBlend(palette),
            }}
          />
        );
      })}
      <Grain opacity={grain} seed={seed} />
    </AbsoluteFill>
  );
}

function AuraDemo(props: AuraProps) {
  return (
    <AbsoluteFill>
      <Aura {...props} />
      <BgTitle name="Aura" />
    </AbsoluteFill>
  );
}

export const auraEntry = defineEntry<AuraProps>({
  id: "bg-aura",
  category: "backgrounds",
  title: "Aura",
  description:
    "Manchas de color suaves que flotan sin parar, con grano de película. En las paletas de varios colores usa los acentos; en las de dos colores, la tinta muy transparente sobre el fondo.",
  component: AuraDemo,
  defaultProps: { intensity: 0.6, speed: 1, blobs: 5, grain: 0.1, seed: 3 },
  propsDoc: {
    intensity: "Fuerza del color, de 0 a 1. Bajala si encima va mucho texto.",
    speed: "Velocidad de la deriva (1 = lenta, 2 = el doble).",
    blobs: "Cantidad de manchas, de 2 a 8.",
    grain: "Opacidad del grano, de 0 a 1 (0 = sin grano).",
    seed: "Semilla: cambiala para otra disposición de manchas.",
  },
  durationInFrames: 180,
  stillFrame: 90,
  palette: "aura",
  tags: ["fondo", "gradiente", "aura", "glow", "grano", "loop"],
  tips: [
    "Es el fondo más seguro para títulos y placas: no tiene bordes duros que compitan con el texto.",
    "Funciona igual con cualquier duración porque deriva con ruido: no hay un corte de loop.",
    "Con paletas de dos colores queda sobrio; con aura, cinetica o neon, más vibrante.",
  ],
});
