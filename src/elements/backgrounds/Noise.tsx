import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { EASE, progress, useClapy } from "../../system";
import { BgTitle, Grain, type GrainMode } from "./_shared";

export type NoiseProps = {
  /** 0 to 1. Around 0.1–0.25 over footage, more for a heavy look. */
  opacity: number;
  /** Grain size: 1 = fine, 2 = coarse. */
  size: number;
  /** New grain every N frames: 1 = every frame, 2 = "on twos" (more filmic). */
  refresh: number;
  /** "duo": ink and paper specks; "ink" or "paper": only one of them. */
  mode: GrainMode;
  seed: number;
};

/**
 * Animated grain overlay (SVG feTurbulence reseeded on every frame), in the palette colors.
 * It is transparent: put it last, on top of anything (footage, backgrounds, titles).
 */
export function Noise({ opacity = 0.2, size = 1, refresh = 1, mode = "duo", seed = 0 }: Partial<NoiseProps>) {
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <Grain opacity={opacity} size={size} refresh={refresh} mode={mode} seed={seed} />
    </AbsoluteFill>
  );
}

/** A poster-like scene (paper + a big ink disc) so the grain shows on both colors. */
function NoiseDemo(props: NoiseProps) {
  const frame = useCurrentFrame();
  const { palette, vmin, box } = useClapy();
  const grow = progress(frame, 0, 26, EASE.out);
  const d = vmin * 0.74 * (0.92 + 0.08 * grow);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  return (
    <AbsoluteFill style={{ backgroundColor: palette.paper }}>
      <div
        style={{
          position: "absolute",
          left: cx - d / 2,
          top: cy - d / 2,
          width: d,
          height: d,
          borderRadius: "50%",
          backgroundColor: palette.ink,
        }}
      />
      <BgTitle name="Ruido" color={palette.paper} />
      <Noise {...props} />
    </AbsoluteFill>
  );
}

export const noiseEntry = defineEntry<NoiseProps>({
  id: "bg-noise",
  category: "backgrounds",
  title: "Ruido (grano)",
  description:
    "Grano de película animado, en los colores de la paleta, que se pone encima de cualquier cosa: grabaciones, fondos o títulos. Le da textura y disimula el banding de los degradados.",
  component: NoiseDemo,
  defaultProps: { opacity: 0.2, size: 1, refresh: 1, mode: "duo", seed: 0 },
  propsDoc: {
    opacity: "Opacidad, de 0 a 1. Entre 0,1 y 0,25 encima de video; más para un look sucio.",
    size: "Tamaño del grano: 1 = fino, 2 = grueso.",
    refresh: "Cada cuántos cuadros cambia el grano: 1 = en cada cuadro, 2 = más cinematográfico.",
    mode: "«duo»: motas de tinta y de fondo; «ink» o «paper»: solo de un color.",
    seed: "Semilla del grano.",
  },
  durationInFrames: 90,
  stillFrame: 45,
  palette: "blanco-negro",
  tags: ["fondo", "grano", "ruido", "textura", "film", "overlay"],
  tips: [
    "Ponelo al final de la escena, encima de todo: es transparente y no tapa nada.",
    "Sobre degradados oscuros (como bg-gradient-mesh) evita las franjas de banding.",
    "Con refresh 2 y size 1,5 queda más analógico; con opacidad alta, muy sucio.",
  ],
});
