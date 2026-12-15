import type { ReactNode } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { FakeScreen, useDemoHidden } from "../../demo";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, progress, useClapy } from "../../system";
import { brightest, clamp, darkest, FilterDefs, FxRoot, num, r1, scanlines, useFineDetail, useImageReady, useSafeId, wholePx } from "./_shared";

export type CrtProps = {
  /** Overall strength of the tube look (scanlines, glow, dark edges), 0 to 1. */
  amount: number;
  /** How curved the glass is, 0 to 1. */
  curvature: number;
  /** Red, green and blue phosphor stripes, 0 to 1. */
  mask: number;
  /** Brightness flicker and the rolling refresh band, 0 to 1. */
  flicker: number;
};

const maps = new Map<string, string>();

/**
 * Barrel displacement map for a W×H frame, drawn once on a small canvas (it is smooth, so it scales up
 * well). Every pixel samples the picture at d·(1 + k·ρ²) from the center (ρ = distance / half
 * diagonal): the middle bulges and the edges curve in, like a tube. Red and green hold the x and y
 * offsets for k = 1, divided by the long side; the filter scale sets k.
 */
function barrelMapUrl(W: number, H: number): string {
  if (typeof document === "undefined") return "";
  const key = `${Math.round(W)}x${Math.round(H)}`;
  const hit = maps.get(key);
  if (hit) return hit;
  const long = 256;
  const mw = W >= H ? long : Math.max(16, Math.round((long * W) / H));
  const mh = W >= H ? Math.max(16, Math.round((long * H) / W)) : long;
  const canvas = document.createElement("canvas");
  canvas.width = mw;
  canvas.height = mh;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(mw, mh);
  const r0 = (W * W + H * H) / 4;
  const M = Math.max(W, H);
  for (let j = 0; j < mh; j++) {
    for (let i = 0; i < mw; i++) {
      const X = ((i + 0.5) / mw - 0.5) * W;
      const Y = ((j + 0.5) / mh - 0.5) * H;
      const rho2 = (X * X + Y * Y) / r0;
      const o = (j * mw + i) * 4;
      img.data[o] = Math.round(255 * clamp(0.5 + (X * rho2) / M));
      img.data[o + 1] = Math.round(255 * clamp(0.5 + (Y * rho2) / M));
      img.data[o + 2] = 0;
      img.data[o + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL("image/png");
  maps.set(key, url);
  return url;
}

/**
 * CRT monitor: the footage bulges on curved glass with rounded dark corners, with scanlines, a red,
 * green and blue phosphor mask, a soft glow, a gentle flicker with a rolling refresh band and a
 * reflection on the glass. `children` (the footage) goes inside, through one SVG filter.
 */
export function Crt({ amount, curvature, mask, flicker, children }: CrtProps & { children?: ReactNode }) {
  const frame = useCurrentFrame();
  const { width: W, height: H, fps, u, vmin, palette } = useClapy();
  const id = useSafeId("fxcrt");
  const A = clamp(num(amount, 0.8));
  const C = clamp(num(curvature, 0.5));
  const Mk = clamp(num(mask, 0.5));
  const F = clamp(num(flicker, 0.4));
  const light = brightest(palette);
  const dark = darkest(palette);
  const url = barrelMapUrl(W, H);
  useImageReady(url);

  // Patterns in whole pixels; they fade out when the render is too small to show them (previews).
  const P = wholePx(3 * u);
  const L = Math.max(1, Math.round(P / 3));
  const p = wholePx(u);
  const s = 0.5 * A * useFineDetail(P);
  const m = 0.35 * Mk * useFineDetail(3 * p);
  // Lost brightness (dark scanline rows, mask) comes back inside the filter as a gamma lift, so bright
  // footage keeps its detail instead of clipping to white (a linear gain would).
  const gain = 1 / (1 - (s * L) / P) / (1 - (2 * m) / 3);
  const lift = Math.min(1, Math.max(0.6, 1 / gain));
  // Phosphor stripes: each lets its own channel through and dims the other two (multiply).
  const dim = Math.round(255 * (1 - m));
  const stripes = [`rgb(255, ${dim}, ${dim})`, `rgb(${dim}, 255, ${dim})`, `rgb(${dim}, ${dim}, 255)`];
  const k = 0.11 * C;
  const bend = url && k > 0.001 ? k * Math.max(W, H) : 0;

  // Flicker: a tiny frame-to-frame dip and a soft bright band rolling down.
  const dip = F * 0.045 * random(`fx-crt-${frame}`);
  const band = ((frame / (2.6 * fps)) % 1) * 1.5 - 0.25;

  // Tube: rounded glass inset a little from the frame.
  const inset = vmin * (0.008 + 0.02 * C) * A;
  const radius = vmin * (0.03 + 0.07 * C);
  const tube = `M0 0H${W}V${H}H0Z M${r1(inset + radius)} ${r1(inset)}H${r1(W - inset - radius)}A${r1(radius)} ${r1(radius)} 0 0 1 ${r1(W - inset)} ${r1(inset + radius)}V${r1(H - inset - radius)}A${r1(radius)} ${r1(radius)} 0 0 1 ${r1(W - inset - radius)} ${r1(H - inset)}H${r1(inset + radius)}A${r1(radius)} ${r1(radius)} 0 0 1 ${r1(inset)} ${r1(H - inset - radius)}V${r1(inset + radius)}A${r1(radius)} ${r1(radius)} 0 0 1 ${r1(inset + radius)} ${r1(inset)}Z`;
  const on = A > 0.01 || C > 0.01;

  return (
    <FxRoot>
      <AbsoluteFill style={{ filter: on ? `url(#${id})` : undefined }}>{children}</AbsoluteFill>
      <FilterDefs>
        {on ? (
          <filter id={id} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
            {/* Glow first (light spills across the rows, as on a real tube), then the curved glass. */}
            <feGaussianBlur in="SourceGraphic" stdDeviation={r1(3.5 * u)} result="soft" />
            <feComposite in="SourceGraphic" in2="soft" operator="arithmetic" k2={1 - r1(10 * A) / 100} k3={r1(24 * A) / 100} result="lit" />
            {bend > 0 && (
              <>
                <feImage href={url} x={0} y={0} width={Math.round(W)} height={Math.round(H)} preserveAspectRatio="none" result="map" />
                <feDisplacementMap in="lit" in2="map" scale={r1(bend)} xChannelSelector="R" yChannelSelector="G" result="bent" />
              </>
            )}
            <feComponentTransfer in={bend > 0 ? "bent" : "lit"} result="bright">
              <feFuncR type="gamma" amplitude={1} exponent={lift.toFixed(4)} offset={0.01 * A} />
              <feFuncG type="gamma" amplitude={1} exponent={lift.toFixed(4)} offset={0.01 * A} />
              <feFuncB type="gamma" amplitude={1} exponent={lift.toFixed(4)} offset={0.01 * A} />
            </feComponentTransfer>
            <feFlood floodColor={dark} result="glass" />
            <feMerge>
              <feMergeNode in="glass" />
              <feMergeNode in="bright" />
            </feMerge>
          </filter>
        ) : null}
      </FilterDefs>
      {on && (
        <>
          {/* Darker toward the curved edges. */}
          <AbsoluteFill
            style={{
              background: `radial-gradient(ellipse farthest-side at 50% 50%, transparent ${r1(70 - 18 * C)}%, ${alpha(dark, 0.22 * A)} 88%, ${alpha(dark, 0.6 * A)} 100%)`,
            }}
          />
          {/* Raster: straight, pixel-exact stripes and scanlines (cheap in 4K, no resampling moiré). */}
          {m > 0.005 && (
            <AbsoluteFill
              style={{
                backgroundImage: `repeating-linear-gradient(90deg, ${stripes[0]} 0px, ${stripes[0]} ${p}px, ${stripes[1]} ${p}px, ${stripes[1]} ${2 * p}px, ${stripes[2]} ${2 * p}px, ${stripes[2]} ${3 * p}px)`,
                mixBlendMode: "multiply",
              }}
            />
          )}
          {s > 0.005 && <div style={scanlines(dark, P, L, s)} />}
          {dip > 0.002 && <AbsoluteFill style={{ backgroundColor: alpha(dark, dip) }} />}
          {F > 0 && (
            <AbsoluteFill
              style={{
                background: `linear-gradient(180deg, transparent ${r1((band - 0.16) * 100)}%, ${alpha(light, 0.045 * F)} ${r1(band * 100)}%, transparent ${r1((band + 0.16) * 100)}%)`,
              }}
            />
          )}
          {/* Glass: a soft reflection on the top left and a faint sheen. */}
          <AbsoluteFill
            style={{
              background: `radial-gradient(ellipse 46% 34% at 24% 16%, ${alpha(light, 0.085 * A)}, transparent 70%), linear-gradient(160deg, ${alpha(light, 0.035 * A)} 0%, transparent 42%)`,
            }}
          />
          {/* Rounded corners of the tube, with an inner shadow along the glass edge. */}
          <div
            style={{
              position: "absolute",
              left: inset,
              top: inset,
              width: W - 2 * inset,
              height: H - 2 * inset,
              borderRadius: radius,
              boxShadow: `inset 0 0 ${r1(26 * u)}px ${r1(4 * u)}px ${alpha(dark, 0.75 * A)}`,
            }}
          />
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
            <path d={tube} fill={dark} fillRule="evenodd" />
          </svg>
        </>
      )}
    </FxRoot>
  );
}

function CrtDemo(props: CrtProps) {
  const frame = useCurrentFrame();
  // Before/after: the tube look comes in over the first second.
  const k = useDemoHidden() ? 1 : progress(frame, 8, 22, EASE.inOut);
  return (
    <Crt amount={props.amount * k} curvature={props.curvature * k} mask={props.mask * k} flicker={props.flicker * k}>
      <FakeScreen />
    </Crt>
  );
}

export const crtEntry = defineEntry<CrtProps>({
  id: "fx-crt",
  category: "fx",
  title: "Monitor CRT",
  description:
    "Convierte la toma en un monitor de tubo: vidrio curvo con esquinas redondeadas, líneas de barrido, la trama de fósforo rojo, verde y azul, un brillo suave, parpadeo y el reflejo del vidrio. La toma va adentro.",
  component: CrtDemo,
  defaultProps: { amount: 0.85, curvature: 0.5, mask: 0.5, flicker: 0.4 },
  propsDoc: {
    amount: "Fuerza del look de tubo (líneas, brillo, bordes oscuros), de 0 a 1.",
    curvature: "Qué tan curvo es el vidrio, de 0 a 1 (0 = pantalla plana).",
    mask: "Trama de fósforo rojo, verde y azul, de 0 a 1. Se aprecia mejor al ver el video en grande.",
    flicker: "Parpadeo y franja de refresco que baja, de 0 a 1.",
  },
  durationInFrames: 120,
  stillFrame: 80,
  palette: "menta-tinta",
  tags: ["crt", "monitor", "tubo", "retro", "líneas", "pantalla", "look"],
  tips: [
    "Envolvé tu toma: <Crt><OffthreadVideo src={…} /></Crt>. Con grabaciones de pantalla, terminales o videojuegos queda perfecto.",
    "Las líneas y la trama son finas a propósito: en las vistas previas chicas se esconden para no hacer moiré, pero en el video final (1080p o 4K) se ven.",
    "Bajá curvature a 0,2 para un monitor moderno, o subila a 1 para un televisor viejo. El borde toma el color oscuro de la paleta.",
  ],
});
