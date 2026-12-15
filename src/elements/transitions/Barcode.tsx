import { linearTiming, type TransitionPresentation } from "@remotion/transitions";
import { AbsoluteFill } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, useClapy, type Palette } from "../../system";
import {
  brightest,
  clamp,
  CLIP_NONE,
  darkest,
  demoTimeline,
  demoWindow,
  FILL,
  rectsPath,
  rnd,
  seg,
  TransitionDemo,
  TransitionSfx,
  useSafeId,
  type PresentationProps,
} from "./_shared";
import { opposite, pathClip } from "./_shared-a";

/**
 * Barcode: vertical bars of random widths (1 to 4 units, like a real barcode but meaningless) slide
 * down or up into place, sweeping left to right, until the frame is one big barcode. A scan line
 * runs over it, then every bar keeps sliding the same way and leaves, uncovering the new scene.
 * The moving tip of each bar has a thin cap in the opposite color, so it reads on any background.
 */
export type BarcodeOptions = {
  /** How many bars (12 to 80). */
  bars: number;
  sound: boolean;
};

export const BARCODE_DEFAULTS: BarcodeOptions = { bars: 30, sound: true };

/** Recommended timing: 30 frames. */
export const barcodeTiming = linearTiming({ durationInFrames: 30 });

/** Sweep across the bars, time each bar takes to slide, start of the way out. */
const SPREAD = 0.28;
const SLIDE = 0.17;
const OUT0 = 0.5;
/** Scan line window. */
const SCAN: [number, number] = [0.28, 0.7];
/** Width units of a bar, picked at random. */
const UNITS = [1, 1, 2, 2, 3, 4];

type Bar = { x: number; w: number; down: boolean; order: number; color: string };

function barLayout(count: number, W: number, palette: Palette): Bar[] {
  const n = Math.round(clamp(count, 12, 80));
  const units = Array.from({ length: n }, (_, i) => UNITS[Math.floor(rnd("barcode-w", i) * UNITS.length)]);
  const total = units.reduce((a, b) => a + b, 0);
  const nAcc = palette.accents.length;
  let x = 0;
  let prev = 0;
  return units.map((unit, i) => {
    const w = (unit / total) * W;
    // Duo: ink and paper alternate (a barcode). Multi: a different accent than the bar before.
    let color: string;
    if (palette.kind === "duo") color = i % 2 === 0 ? palette.ink : palette.paper;
    else {
      prev = i === 0 ? 1 : (prev + 1 + Math.floor(rnd("barcode-c", i) * Math.max(1, nAcc - 1))) % nAcc;
      color = accentAt(palette, prev);
    }
    const bar = { x, w, down: rnd("barcode-d", i) < 0.5, order: clamp(0.78 * ((x + w / 2) / W) + 0.22 * rnd("barcode-o", i)), color };
    x += w;
    return bar;
  });
}

function BarcodePresentation({
  children,
  presentationDirection: side,
  presentationProgress,
  presentationDurationInFrames: T,
  passedProps,
}: PresentationProps<BarcodeOptions>) {
  const { width: W, height: H, vmin, palette } = useClapy();
  const glowId = useSafeId("barcode-glow");
  const p = clamp(presentationProgress);
  const entering = side === "entering";
  const active = p > 0 && p < 1;
  const bars = barLayout(passedProps.bars, W, palette);
  const capH = 0.014 * vmin;

  const shapes = bars.map((b) => {
    const t0 = SPREAD * b.order;
    const fill = EASE.out(seg(p, t0, t0 + SLIDE));
    const out = EASE.inOut(seg(p, OUT0 + t0, OUT0 + t0 + SLIDE));
    // Down bars grow from the top and leave through the bottom; up bars the other way.
    const y0 = b.down ? H * out : H * (1 - fill);
    const y1 = b.down ? H * fill : H * (1 - out);
    return { ...b, fill, out, y0, y1 };
  });

  let clip: string | undefined;
  if (entering && active) {
    if (p <= OUT0) clip = CLIP_NONE;
    else if (p < OUT0 + SPREAD + SLIDE) {
      const rects: Array<[number, number, number, number]> = [];
      for (const s of shapes) {
        if (s.out <= 0) continue;
        const h = H * s.out + 1;
        rects.push([s.x - 0.5, s.down ? -1 : H - h + 1, s.w + 1, h]);
      }
      const d = rectsPath(rects);
      clip = d ? pathClip(d) : CLIP_NONE;
    }
  }

  const scanT = seg(p, SCAN[0], SCAN[1]);
  const scanY = H * (-0.05 + 1.1 * EASE.inOut(scanT));
  const scanA = Math.min(seg(p, SCAN[0], SCAN[0] + 0.06), 1 - seg(p, SCAN[1] - 0.06, SCAN[1]));
  const line = 0.006 * vmin;
  const glowH = 0.16 * vmin;
  const glow = palette.kind === "duo" ? brightest(palette) : accentAt(palette, 1);

  const zoom = entering ? 1 + 0.035 * (1 - EASE.out(seg(p, OUT0, 1))) : 1 + 0.025 * EASE.in(seg(p, 0, OUT0));

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ clipPath: clip, opacity: entering && p <= 0 ? 0 : undefined }}>
        <AbsoluteFill style={{ transform: active ? `scale(${zoom})` : undefined }}>{children}</AbsoluteFill>
      </AbsoluteFill>
      {entering && active ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={FILL}>
          <defs>
            <linearGradient id={glowId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={glow} stopOpacity={0} />
              <stop offset="0.5" stopColor={glow} stopOpacity={0.45} />
              <stop offset="1" stopColor={glow} stopOpacity={0} />
            </linearGradient>
          </defs>
          {shapes.map((s, i) =>
            s.y1 - s.y0 < 0.25 ? null : (
              <g key={i}>
                <rect x={s.x - 0.5} y={s.y0} width={s.w + 1} height={s.y1 - s.y0} fill={s.color} />
                {s.fill < 1 ? (
                  <rect
                    x={s.x - 0.5}
                    y={s.down ? Math.max(s.y0, s.y1 - capH) : s.y0}
                    width={s.w + 1}
                    height={Math.min(capH, s.y1 - s.y0)}
                    fill={opposite(palette, s.color)}
                  />
                ) : null}
                {s.out > 0 ? (
                  <rect
                    x={s.x - 0.5}
                    y={s.down ? s.y0 : Math.max(s.y0, s.y1 - capH)}
                    width={s.w + 1}
                    height={Math.min(capH, s.y1 - s.y0)}
                    fill={opposite(palette, s.color)}
                  />
                ) : null}
              </g>
            ),
          )}
          {scanA > 0 ? (
            <g opacity={scanA}>
              <rect x={0} y={scanY - glowH / 2} width={W} height={glowH} fill={`url(#${glowId})`} />
              <rect x={0} y={scanY - line * 1.5} width={W} height={line * 3} fill={darkest(palette)} />
              <rect x={0} y={scanY - line / 2} width={W} height={line} fill={brightest(palette)} />
            </g>
          ) : null}
        </svg>
      ) : null}
      <TransitionSfx
        side={side}
        enabled={passedProps.sound}
        cues={[
          { name: "type", at: 0, volume: 0.35 },
          { name: "ding", at: 0.5 * T, volume: 0.35 },
          { name: "swoosh", at: (OUT0 + SPREAD / 2 + SLIDE / 2) * T - 8, volume: 0.55 },
        ]}
      />
    </AbsoluteFill>
  );
}

/** The barcode wipe as a @remotion/transitions presentation. */
export function barcode(options: Partial<BarcodeOptions> = {}): TransitionPresentation<BarcodeOptions> {
  return { component: BarcodePresentation, props: { ...BARCODE_DEFAULTS, ...options } };
}

function BarcodeDemo(props: BarcodeOptions) {
  return <TransitionDemo presentation={barcode(props)} timing={barcodeTiming} />;
}

const T = 30;
export const barcodeEntry = defineEntry<BarcodeOptions>({
  id: "tr-barcode",
  category: "transitions",
  title: "Código de barras",
  description:
    "Barras verticales de anchos al azar bajan o suben en barrido hasta armar un código de barras que tapa todo. Pasa una línea de escaneo y las barras siguen de largo para dejar ver la escena nueva.",
  component: BarcodeDemo,
  defaultProps: BARCODE_DEFAULTS,
  propsDoc: {
    bars: "Cuántas barras (de 12 a 80). Menos barras se ve más gráfico; más barras, más fino.",
    sound: "Si suenan el tecleo de las barras, el pitido del escaneo y el swoosh de salida.",
  },
  durationInFrames: 90,
  stillFrame: demoWindow(T).start + 15,
  timeline: demoTimeline(T, 0.12, 0.9),
  palette: "blanco-negro",
  sounds: ["type", "ding", "swoosh"],
  tags: ["código de barras", "barras", "escaneo", "retail", "precio", "gráfico"],
  tips: [
    "Ideal para pasar a una oferta, un precio o un producto: el pitido del escaneo ya vende la idea.",
    "Con bars entre 20 y 40 se ve como un código de verdad; con 12 queda más bold y gráfico.",
  ],
});
