import { useId } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { capHeightOf, capTopOf, fitSize, fontCss, rr, textWidth, wobble } from "../intros/_shared";

export type LogoResolveProps = {
  name: string;
  tagline: string;
  sound: boolean;
};

const lin = (x: number) => x;
const NAME_KEY = "display800";
const TAG_KEY = "mono700";
const TAG_LS = 0.2;
const GAP = 0.1; // gap between cells, in cells

/** The four pieces of the mark (a 2 × 2 grid of a quarter disc, a disc, a square and a quarter disc). */
function piecePath(k: number, c: number): string {
  if (k === 0) return `M ${c} ${c} L 0 ${c} A ${c} ${c} 0 0 1 ${c} 0 Z`;
  if (k === 1) return `M 0 ${c / 2} A ${c / 2} ${c / 2} 0 1 1 ${c} ${c / 2} A ${c / 2} ${c / 2} 0 1 1 0 ${c / 2} Z`;
  if (k === 2) return `M 0 0 H ${c} V ${c} H 0 Z`;
  return `M 0 0 L ${c} 0 A ${c} ${c} 0 0 1 0 ${c} Z`;
}

/** Where each piece comes from (multiples of the frame size) and how much it spins on the way. */
const FROM = [
  { x: -0.75, y: -0.65, r: -200 },
  { x: 0.8, y: -0.6, r: 160 },
  { x: -0.8, y: 0.7, r: -150 },
  { x: 0.75, y: 0.65, r: 220 },
];

/** Four flat shapes fly in, lock into a mark with a bump each, a glint sweeps it and the name slides out. */
export function LogoResolve({ name, tagline, sound }: LogoResolveProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isLandscape, durationInFrames: D } = useClapy();
  const clipId = `lr-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const duo = p.kind === "duo";
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const tag = tagline.trim().toUpperCase();

  // Layout.
  const M = isLandscape ? Math.min(box.height * 0.42, 380 * u) : Math.min(box.width * 0.5, box.height * 0.3, 420 * u);
  const c = M / (2 + GAP);
  const sideGap = 70 * u;
  const nameMaxW = isLandscape ? box.width - M - sideGap - 40 * u : box.width * 0.9;
  const nSize = Math.min(M * 0.42, fitSize(name, NAME_KEY, nameMaxW, Infinity));
  const nCap = capHeightOf(NAME_KEY, nSize);
  const nameW = textWidth(name, NAME_KEY, nSize);
  const tSize = tag ? Math.min(Math.max(28 * ut, nSize * 0.24), fitSize(tag, TAG_KEY, nameMaxW, Infinity, TAG_LS)) : 0;
  const tCap = capHeightOf(TAG_KEY, tSize);
  const tagW = tag ? textWidth(tag, TAG_KEY, tSize, TAG_LS) : 0;
  const tGap = tag ? Math.max(26 * u, nSize * 0.42) : 0;
  const textH = nCap + (tag ? tGap + tCap : 0);
  let mx: number; // mark top-left
  let my: number;
  let nameX: number;
  let nameTop: number; // cap top
  if (isLandscape) {
    const total = M + sideGap + Math.max(nameW, tagW);
    mx = cx - total / 2;
    my = cy - M / 2;
    nameX = mx + M + sideGap;
    nameTop = cy - textH / 2;
  } else {
    const total = M + 0.55 * M + textH;
    mx = cx - M / 2;
    my = cy - total / 2;
    nameX = cx - nameW / 2;
    nameTop = my + M + 0.55 * M;
  }
  const cell = (k: number) => ({ x: mx + (k % 2) * c * (1 + GAP), y: my + Math.floor(k / 2) * c * (1 + GAP) });

  // Timeline.
  const FLY = (k: number) => 3 + k * 6;
  const FLY_D = 15;
  const LOCK = (k: number) => FLY(k) + FLY_D;
  const ALL = LOCK(3);
  const SWEEP = ALL + 6;
  const NAME0 = ALL + 4;
  const TAG0 = NAME0 + 12;
  const EXIT = D - 26; // the name hides behind the mark first, then the pieces leave

  // The whole mark bumps on each lock.
  const bump = [0, 1, 2, 3].reduce((a, k) => a + wobble(frame - LOCK(k), k === 3 ? 0.06 : 0.035, 2, 1.2), 0);
  const mcx = mx + M / 2;
  const mcy = my + M / 2;
  const colorOf = (k: number) => (duo ? p.ink : accentAt(p, k));
  const glint = duo ? p.paper : alpha(p.ink, 0.9);

  const pieces = [0, 1, 2, 3].map((k) => {
    const t = progress(frame, FLY(k), FLY_D, lin);
    const out = EASE.in(progress(frame, EXIT + 10 + (3 - k) * 2, 12, lin));
    if (t <= 0) return null;
    const e = EASE.out(t);
    const { x, y } = cell(k);
    const f = FROM[k];
    const dx = (1 - e) * f.x * width + out * -f.x * width * 0.9;
    const dy = (1 - e) * f.y * height + out * -f.y * height * 0.9;
    const rot = (1 - e) * f.r + wobble(frame - LOCK(k), 6, 2, 1.3) + out * -f.r * 0.6;
    const sc = mix(0.4, 1, e) * (1 + wobble(frame - LOCK(k), 0.14, 1.8, 1.4));
    return (
      <path
        key={k}
        d={piecePath(k, c)}
        fill={colorOf(k)}
        transform={`translate(${x + dx + c / 2} ${y + dy + c / 2}) rotate(${rot}) scale(${sc}) translate(${-c / 2} ${-c / 2})`}
      />
    );
  });

  // Glint: two stripes of the background color sweep across the locked mark.
  const sw = EASE.inOut(progress(frame, SWEEP, 16, lin));
  const diag = M * 1.6;
  const sweepX = mix(-diag * 0.75, diag * 0.75, sw);

  // Name slides out from behind the mark (landscape) or rises (otherwise); tagline wipes in.
  const nIn = EASE.out(progress(frame, NAME0, 16, lin));
  const nOut = EASE.in(progress(frame, EXIT, 11, lin));
  const tIn = EASE.out(progress(frame, TAG0, 14, lin));
  const tOut = EASE.in(progress(frame, EXIT - 3, 8, lin));
  const shock = progress(frame, ALL, 18, lin);

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {/* Name and tagline (under the mark, so they can slide out from behind it). */}
      <div
        style={{
          position: "absolute",
          left: isLandscape ? mx + M + 6 * u : 0,
          top: isLandscape ? 0 : nameTop - 0.4 * nSize,
          width: isLandscape ? width : width,
          height: isLandscape ? height : nCap + 0.8 * nSize,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            ...fontCss(NAME_KEY, nSize),
            position: "absolute",
            left: isLandscape ? nameX - (mx + M + 6 * u) : nameX,
            top: (isLandscape ? nameTop : 0.4 * nSize) - capTopOf(NAME_KEY, nSize),
            transform: isLandscape
              ? `translateX(${-(1 - nIn + nOut) * (nameW + sideGap)}px)`
              : `translateY(${(1 - nIn + nOut) * (nCap + 0.6 * nSize)}px)`,
            color: p.ink,
          }}
        >
          {name}
        </div>
      </div>
      {tag && (
        <div
          style={{
            ...fontCss(TAG_KEY, tSize, TAG_LS),
            position: "absolute",
            left: isLandscape ? nameX : cx - tagW / 2 + (TAG_LS * tSize) / 2,
            top: nameTop + nCap + tGap - capTopOf(TAG_KEY, tSize),
            color: alpha(p.ink, 0.75),
            clipPath: `inset(-20% ${(1 - tIn) * 100}% -20% 0)`,
            opacity: 1 - tOut,
          }}
        >
          {tag}
        </div>
      )}

      <svg width={width} height={height} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <clipPath id={clipId}>
            {[0, 1, 2, 3].map((k) => (
              <path key={k} d={piecePath(k, c)} transform={`translate(${cell(k).x} ${cell(k).y})`} />
            ))}
          </clipPath>
        </defs>
        {shock > 0 && shock < 1 && (
          <circle cx={mcx} cy={mcy} r={M * 0.72 + EASE.out(shock) * M * 0.45} fill="none" stroke={duo ? p.ink : accentAt(p, 4)} strokeWidth={5 * u * (1 - shock)} opacity={1 - shock} />
        )}
        <g transform={`translate(${mcx} ${mcy}) scale(${1 + bump}) translate(${-mcx} ${-mcy})`}>
          {pieces}
          {sw > 0 && sw < 1 && (
            <g clipPath={`url(#${clipId})`}>
              <g transform={`translate(${mcx + sweepX} ${mcy}) rotate(28)`}>
                <rect x={-c * 0.07} y={-diag} width={c * 0.14} height={diag * 2} fill={glint} />
                <rect x={c * 0.13} y={-diag} width={c * 0.045} height={diag * 2} fill={glint} />
              </g>
            </g>
          )}
        </g>
      </svg>

      <Sfx name="swoosh" at={FLY(0)} volume={0.35} enabled={sound} />
      <Sfx name="swoosh" at={FLY(2)} volume={0.3} enabled={sound} />
      {[0, 1, 2].map((k) => (
        <Sfx key={k} name="hit" at={LOCK(k)} volume={0.35 + rr(`lr-v-${k}`, 0, 0.1)} enabled={sound} />
      ))}
      <Sfx name="impact" at={ALL} volume={0.5} enabled={sound} />
      <Sfx name="sparkle" at={SWEEP + 2} volume={0.35} enabled={sound} />
      <Sfx name="swish-up" at={NAME0 - 6} volume={0.3} enabled={sound} />
      <Sfx name="whoosh" at={Math.max(0, EXIT)} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

export const logoResolveEntry = defineEntry<LogoResolveProps>({
  id: "outro-logo-resolve",
  category: "outros",
  title: "Logo que se arma",
  description:
    "Cuatro formas planas entran girando desde las esquinas y encajan en una marca con un golpe cada una; un brillo la cruza y el nombre sale de atrás con su bajada.",
  component: LogoResolve,
  defaultProps: { name: "Estudio Sol", tagline: "Diseño en movimiento", sound: true },
  propsDoc: {
    name: "Nombre de la marca, al lado de la marca en horizontal y debajo en vertical.",
    tagline: "Bajada chica en mono. Vacío para no mostrarla.",
    sound: "Si suenan las entradas, los encastres, el brillo y la salida.",
  },
  durationInFrames: 150,
  stillFrame: 80,
  palette: "amarillo-negro",
  sounds: ["swoosh", "hit", "impact", "sparkle", "swish-up", "whoosh"],
  tags: ["cierre", "logo", "marca", "formas", "bauhaus"],
  tips: [
    "La marca está hecha de formas genéricas: sirve como logo provisorio o para cerrar con el nombre de un proyecto.",
    "En paletas multicolor cada pieza toma un acento distinto; en dúo, el brillo es un corte del color de fondo.",
  ],
});
