import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, useClapy } from "../../system";
import { clamp, farthestCorner, FilterDefs, FxRoot, framesOf, num, useImageReady, useSafeId, ZoomBlurFilter, zoomRampUrl } from "./_shared";

export type ZoomPunchProps = {
  /** Seconds where the camera punches in. */
  hits: number[];
  /** Zoom at the end of the punch (1.3 = 30 % closer). */
  zoom: number;
  /** Point the zoom goes to, 0 to 1 from the top left (0.5, 0.5 = center). */
  focus: { x: number; y: number };
  /** Seconds the zoom holds before easing back. */
  hold: number;
  /** "seco": instant, with a small bounce; "suave": eases in over a few frames. */
  ease: "seco" | "suave";
  /** Zoom blur on the fast moves, 0 to 1. */
  blur: number;
};

/** 0 → 1 → 0 shape of one punch, `d` frames after its hit. */
function punch(d: number, fps: number, ease: ZoomPunchProps["ease"], hold: number): number {
  if (d < 0) return 0;
  const inFrames = ease === "suave" ? Math.round(0.3 * fps) : 0;
  const outFrames = Math.round(0.4 * fps);
  const holdFrames = Math.max(0, Math.round(hold * fps));
  const end = inFrames + holdFrames;
  if (d >= end + outFrames) return 0;
  const back = 1 - EASE.inOut(clamp((d - end) / outFrames));
  if (ease === "suave") return Math.min(EASE.out(clamp(d / Math.max(1, inFrames))), back);
  // Instant, overshooting a little and settling within a few frames.
  const s = (d / fps) * 30;
  return Math.min(1 + 0.12 * Math.exp(-s / 1.5) * Math.cos(s * 1.3), back);
}

function zoomAt(frame: number, fps: number, hits: number[], Z: number, ease: ZoomPunchProps["ease"], hold: number): number {
  let g = 0;
  for (const h of hits) g = Math.max(g, punch(frame - h, fps, ease, hold));
  return 1 + (Z - 1) * g;
}

/**
 * Zoom punch: at each hit the footage jumps (or eases) closer toward a focus point, holds, and eases
 * back, with a short zoom blur on the fast moves. The zoom is never below 1 and the focus point
 * stays put, so the edges never show. `children` (the footage) goes inside.
 */
export function ZoomPunch({ hits, zoom, focus, hold, ease, blur, children }: ZoomPunchProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps } = useClapy();
  const id = useSafeId("fxzoom");
  const frames = framesOf(hits, fps);
  const Z = Math.max(1, Math.min(3, num(zoom, 1.3)));
  const Hd = Math.max(0, num(hold, 0.45));
  const fx = clamp(num(focus?.x, 0.5));
  const fy = clamp(num(focus?.y, 0.5));
  const cx = fx * W;
  const cy = fy * H;
  const reach = farthestCorner(cx, cy, W, H);
  const url = zoomRampUrl(W, H, cx, cy, reach);
  useImageReady(url);

  const z = zoomAt(frame, fps, frames, Z, ease, Hd);
  const before = zoomAt(frame - 1, fps, frames, Z, ease, Hd);
  // Zoom blur proportional to how fast the scale changes this frame.
  const rate = Math.max(z / before, before / z);
  const magnify = 1 + (rate - 1) * 0.55 * clamp(num(blur, 0.7));
  const blurOn = magnify > 1.006;

  return (
    <FxRoot>
      <AbsoluteFill style={{ overflow: "hidden", filter: blurOn ? `url(#${id})` : undefined }}>
        <AbsoluteFill style={{ transform: `scale(${z.toFixed(4)})`, transformOrigin: `${cx}px ${cy}px` }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <FilterDefs>
        {blurOn ? <ZoomBlurFilter id={id} url={url} width={W} height={H} reach={reach} magnify={magnify} copies={magnify > 1.06 ? 10 : 6} /> : null}
      </FilterDefs>
    </FxRoot>
  );
}

function ZoomPunchDemo(props: ZoomPunchProps) {
  return (
    <ZoomPunch {...props}>
      <FakeCamera />
    </ZoomPunch>
  );
}

export const zoomPunchEntry = defineEntry<ZoomPunchProps>({
  id: "fx-zoom-punch",
  category: "fx",
  title: "Zoom de golpe",
  description:
    "Acerca la toma de golpe hacia un punto en los segundos que marques, la sostiene y vuelve suave, con un desenfoque radial breve en el movimiento. Seco o suave, con el zoom que quieras. La toma va adentro.",
  component: ZoomPunchDemo,
  defaultProps: { hits: [1, 2.3, 3.6], zoom: 1.3, focus: { x: 0.5, y: 0.38 }, hold: 0.45, ease: "seco", blur: 0.7 },
  propsDoc: {
    hits: "Segundos donde entra cada zoom, por ejemplo [1, 2.3]. Marcalos en los golpes de la música o en el remate de una frase.",
    zoom: "Cuánto se acerca: 1,3 = 30 % más cerca. Entre 1,15 y 1,6 queda bien.",
    focus: "Punto hacia donde va el zoom, de 0 a 1 desde arriba a la izquierda: { x: 0.5, y: 0.38 } es una cara centrada.",
    hold: "Segundos que se queda cerca antes de volver.",
    ease: "«seco»: entra de golpe con un pequeño rebote; «suave»: entra en un instante con aceleración.",
    blur: "Desenfoque radial en los movimientos rápidos, de 0 a 1.",
  },
  durationInFrames: 150,
  stillFrame: 30,
  palette: "rojo-negro",
  tags: ["zoom", "golpe", "punch", "ritmo", "énfasis", "movimiento"],
  tips: [
    "Envolvé tu toma: <ZoomPunch hits={[1.2, 2.8]} focus={{ x: 0.5, y: 0.35 }}><OffthreadVideo src={…} /></ZoomPunch>. Poné el foco en la cara o en lo que querés remarcar.",
    "Para videos hablados, usá ease «suave», zoom 1,15 y hold largo (1 o 2 segundos): parece un cambio de plano.",
    "Combinalo con fx-camera-shake o fx-strobe en los mismos segundos para un golpe más fuerte.",
  ],
});
