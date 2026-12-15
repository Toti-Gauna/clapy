import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, useClapy } from "../../system";
import { clamp, FxRoot, num } from "./_shared";

export type StrobeProps = {
  /** Beats per minute. */
  bpm: number;
  /** Flash on every beat (1), every other beat (2)… */
  every: number;
  /** "tinta", "papel", "alterna" (one and one) or "acentos" (cycles the accents in multi palettes). */
  color: "tinta" | "papel" | "alterna" | "acentos";
  /** Strength of the flash, 0 to 1. */
  intensity: number;
  /** Second of the first beat. */
  offset: number;
  /** At most 3 flashes per second (recommended). */
  safe: boolean;
};

/**
 * Strobe: full-frame flashes in a palette color on the beat, each one a bright frame that fades
 * over the next two (at 30 fps). With `safe` it never flashes more than 3 times per second.
 * Drawn on top: `children` (the footage) goes underneath; without it, it is a transparent layer.
 */
export function Strobe({ bpm, every, color, intensity, offset, safe, children }: StrobeProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { fps, palette } = useClapy();
  const I = clamp(num(intensity, 0.85));
  const beat = (60 / Math.max(20, Math.min(400, num(bpm, 120)))) * fps;
  let step = Math.max(1, Math.round(num(every, 1)));
  // Photosensitivity guideline: no more than 3 flashes in any second.
  if (safe) step *= Math.max(1, Math.ceil(fps / 3 / (beat * step) - 1e-6));
  const period = beat * step;
  const start = num(offset, 0) * fps;
  let n = Math.floor((frame - start) / period + 1e-6);
  if (n >= 0 && frame < Math.round(start + n * period)) n -= 1;
  const since = n >= 0 ? frame - Math.round(start + n * period) : -1;
  // 1, ~0.42, ~0.14 over three frames at 30 fps (scaled for other frame rates).
  const s = (since * 30) / fps;
  const a = since >= 0 && s < 3 ? I * Math.exp(-0.87 * s) : 0;
  const fill =
    color === "papel"
      ? palette.paper
      : color === "alterna"
        ? n % 2 === 0
          ? palette.ink
          : palette.paper
        : color === "acentos"
          ? accentAt(palette, n)
          : palette.ink;
  return (
    <FxRoot>
      {children}
      {a > 0.004 && <AbsoluteFill style={{ backgroundColor: alpha(fill, a) }} />}
    </FxRoot>
  );
}

function StrobeDemo(props: StrobeProps) {
  return (
    <Strobe {...props}>
      <FakeCamera />
    </Strobe>
  );
}

export const strobeEntry = defineEntry<StrobeProps>({
  id: "fx-strobe",
  category: "fx",
  title: "Flashes al ritmo",
  description:
    "Destellos de pantalla completa en un color de la paleta en cada golpe de la música: un cuadro fuerte que se apaga en los dos siguientes. Con el modo seguro nunca pasa de 3 por segundo. Va encima de la toma, o solo con fondo transparente para usarlo en cualquier editor.",
  component: StrobeDemo,
  defaultProps: { bpm: 120, every: 1, color: "tinta", intensity: 0.85, offset: 0.5, safe: true },
  propsDoc: {
    bpm: "Golpes por minuto de la música.",
    every: "Cada cuántos golpes hay flash: 1 = en todos, 2 = uno sí y uno no, 4 = uno por compás.",
    color: "«tinta» o «papel»: el color de figura o de fondo de la paleta; «alterna»: uno y uno; «acentos»: recorre los acentos (paletas multi).",
    intensity: "Fuerza del flash, de 0 a 1.",
    offset: "Segundo del primer golpe, para alinearlo con la música.",
    safe: "Modo seguro: como máximo 3 flashes por segundo (recomendado).",
  },
  durationInFrames: 120,
  stillFrame: 46,
  palette: "rosa-negro",
  tags: ["flash", "strobe", "ritmo", "música", "beat", "destello", "overlay"],
  tips: [
    "Ojo: los flashes pueden afectar a personas con epilepsia fotosensible. Dejá safe en true (máximo 3 por segundo), no abuses y avisá al principio del video si hay muchos.",
    "Envolvé tu toma: <Strobe bpm={128} offset={0.2}><OffthreadVideo src={…} /></Strobe>, o exportalo solo con fondo transparente (\"transparent\": true y ProRes 4444) y ponelo arriba de todo en CapCut o Premiere.",
    "Con color «alterna» y every 2 queda un pulso más elegante; combinalo con fx-zoom-punch en los mismos golpes.",
  ],
});
