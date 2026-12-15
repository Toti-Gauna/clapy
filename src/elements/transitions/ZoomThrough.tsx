import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, useClapy } from "../../system";
import {
  brightest,
  clamp,
  demoTimeline,
  demoWindow,
  FILL,
  farthestCorner,
  FilterDefs,
  r1,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  useImageReady,
  useSafeId,
  ZoomBlurFilter,
  zoomRampUrl,
  type Point,
  type PresentationProps,
} from "./_shared";

/**
 * Zoom through: the camera dives into a point of the old scene, faster and faster, and comes out of
 * the new one at the same point, with zoom blur that follows the speed, radial speed lines and a
 * short flash at the cut.
 */
export type ZoomThroughOptions = {
  /** Point the camera dives into (0–1 of the frame). */
  seed: Point;
  /** How deep the dive goes: 2 = soft, 5 = strong, up to 10. */
  depth: number;
  /** Radial speed lines (0 = none). */
  lines: number;
  sound: boolean;
};

export const ZOOM_THROUGH_DEFAULTS: ZoomThroughOptions = { seed: { x: 0.5, y: 0.5 }, depth: 5, lines: 30, sound: true };

/** Recommended timing: 20 frames; the cut falls in the middle. */
export const zoomThroughTiming = linearTiming({ durationInFrames: 20 });

const CUT = 0.5;

/** Camera scale of each side at progress p. */
function scaleAt(entering: boolean, p: number, depth: number): number {
  return entering ? Math.pow(depth * 0.6, 1 - EASE.out(seg(p, CUT, 1))) : Math.pow(depth, EASE.in(seg(p, 0, CUT)));
}

function ZoomThroughPresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<ZoomThroughOptions>) {
  const { width: W, height: H, u, palette } = useClapy();
  const id = useSafeId("zoom");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const sx = passedProps.seed.x * W;
  const sy = passedProps.seed.y * H;
  const depth = Math.max(1.2, Math.min(10, passedProps.depth));
  const R = farthestCorner(sx, sy, W, H);
  const rampUrl = zoomRampUrl(W, H, sx, sy, R);
  useImageReady(rampUrl);

  // In: exponential dive that accelerates into the cut. Out: starts just as fast and settles.
  const scale = scaleAt(entering, p, depth);
  // A three-frame crossfade right on the cut hides the jump between scenes.
  const fade = seg(p, CUT - 0.06, CUT + 0.06);
  const hidden = entering ? p <= CUT - 0.06 : active && p > CUT + 0.06;
  const speed = Math.pow(clamp(1 - Math.abs(p - CUT) / 0.34), 1.4);
  // Zoom blur: how much the image changes size over half a frame (a 180° shutter), as a ratio.
  // The old scene looks back (it is still accelerating), the new one ahead (it is slowing down).
  const half = 0.5 / Math.max(1, T);
  const grow = entering ? scale / scaleAt(true, Math.min(1, p + half), depth) : scale / scaleAt(false, Math.max(0, p - half), depth);
  const magnify = Math.min(1.7, grow);
  const blurred = active && !hidden && magnify > 1.01;
  // Fewer copies when the blur is short: it looks the same and renders faster.
  const copies = magnify < 1.04 ? 3 : magnify < 1.1 ? 5 : 8;

  const rays: Array<{ pts: string; color: string; opacity: number }> = [];
  if (entering && active && speed > 0.02) {
    const n = Math.max(0, Math.min(80, Math.round(passedProps.lines)));
    // Paper and ink alternate, so the rays read over any scene; multi palettes add one accent.
    const colors = palette.kind === "duo" ? [palette.ink, palette.paper] : [palette.ink, palette.paper, accentAt(palette, 2)];
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.7 * rnd("zt-a", i)) / Math.max(1, n)) * Math.PI * 2;
      const phase = (rnd("zt-phase", i) + p * 1.8) % 1;
      const r0 = R * (0.08 + 1.2 * phase * phase);
      const len = R * (0.16 + 0.34 * rnd("zt-len", i)) * (0.4 + 0.9 * speed);
      const th = (5 + 14 * Math.pow(rnd("zt-th", i), 2)) * u * (0.6 + 0.8 * phase);
      // Tapered wedge: a point at the inner end, the full width at the outer end.
      const cx = Math.cos(a);
      const cy = Math.sin(a);
      const nx = -cy * (th / 2);
      const ny = cx * (th / 2);
      const ix = sx + cx * r0;
      const iy = sy + cy * r0;
      const ox = sx + cx * (r0 + len);
      const oy = sy + cy * (r0 + len);
      rays.push({
        pts: `${r1(ix)},${r1(iy)} ${r1(ox + nx)},${r1(oy + ny)} ${r1(ox - nx)},${r1(oy - ny)}`,
        color: colors[i % colors.length],
        opacity: speed * (0.65 + 0.35 * rnd("zt-o", i)) * seg(phase, 0.04, 0.2),
      });
    }
  }
  const flash = entering && active ? 0.5 * Math.pow(clamp(1 - Math.abs(p - CUT) / 0.09), 1.5) : 0;

  return (
    <AbsoluteFill>
      {/* The blur sits outside the scale and the overflow is clipped first, so the filter only ever
          works on the visible frame (W×H) and not on the whole magnified layer: same look, and the
          cost no longer grows with the zoom (important at 4K). */}
      <AbsoluteFill
        style={{
          opacity: active && entering ? fade : undefined,
          visibility: hidden || (entering && p <= 0) ? "hidden" : undefined,
          filter: blurred ? `url(#${id})` : undefined,
          overflow: "hidden",
        }}
      >
        <AbsoluteFill
          style={{
            transform: active ? `scale(${scale})` : undefined,
            transformOrigin: `${r1(sx)}px ${r1(sy)}px`,
          }}
        >
          {children}
        </AbsoluteFill>
      </AbsoluteFill>
      <FilterDefs>
        {blurred ? <ZoomBlurFilter id={id} url={rampUrl} width={W} height={H} reach={R} magnify={magnify} copies={copies} /> : null}
      </FilterDefs>
      {rays.length ? (
        <svg viewBox={`0 0 ${W} ${H}`} style={FILL}>
          {rays.map((r, i) => (
            <polygon key={i} points={r.pts} fill={r.color} opacity={Math.round(r.opacity * 100) / 100} />
          ))}
        </svg>
      ) : null}
      {flash > 0.01 ? <AbsoluteFill style={{ backgroundColor: alpha(brightest(palette), flash) }} /> : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "whoosh", at: CUT * T - 19, volume: 0.7 },
          { name: "hit", at: CUT * T, volume: 0.55 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The zoom through as a @remotion/transitions presentation. */
export function zoomThrough(options: Partial<ZoomThroughOptions> = {}): TransitionPresentation<ZoomThroughOptions> {
  return { component: ZoomThroughPresentation, props: { ...ZOOM_THROUGH_DEFAULTS, ...options } };
}

function ZoomThroughDemo(props: ZoomThroughOptions) {
  return <TransitionDemo presentation={zoomThrough(props)} timing={zoomThroughTiming} />;
}

const T = 20;
export const zoomThroughEntry = defineEntry<ZoomThroughOptions>({
  id: "tr-zoom-through",
  category: "transitions",
  title: "Zoom a través",
  description:
    "La cámara se zambulle en un punto de la escena que sale, cada vez más rápido, y sale de la escena nueva por el mismo punto, con líneas de velocidad radiales y un destello en el corte.",
  component: ZoomThroughDemo,
  defaultProps: ZOOM_THROUGH_DEFAULTS,
  propsDoc: {
    seed: "Punto en el que se mete la cámara, de 0 a 1 en x e y ({ x: 0.5, y: 0.5 } es el centro).",
    depth: "Qué tan profundo es el zoom: 2 es suave, 5 es fuerte, hasta 10.",
    lines: "Cantidad de líneas de velocidad radiales (0 las apaga).",
    sound: "Si suenan el whoosh y el golpe del corte.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 9,
  timeline: demoTimeline(T, 0.2, 0.8),
  palette: "aura",
  sounds: ["whoosh", "hit"],
  tags: ["zoom", "acercamiento", "velocidad", "túnel", "impacto"],
  tips: [
    "Elegí como punto algo que tenga sentido atravesar: una palabra, un ícono, el centro de un gráfico.",
    "Muchos creadores evitan hacer zoom sobre video filmado: al ampliar tanto se nota la pérdida de calidad. Funciona mejor sobre gráficos, texto o capturas nítidas, o con depth bajo (2 a 3).",
    "Con el corte en el beat de la música pega el doble: el golpe cae justo en el medio de la transición.",
  ],
});
