import { Fragment, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, pairAt, progress, Sfx, useClapy, type ClapyLayout } from "../../system";
import { capHeightOf, capTopOf, clamp, contrasts, fitBlock, fontCss, halfPlane, letters, rr, shake, textWidth, wobble } from "./_shared";

export type KineticTypeProps = {
  phrases: string[];
  sound: boolean;
};

type Motion = "punch" | "stack" | "flip" | "cascade";
type Wipe = "rise" | "sweep" | "iris";

const CYCLE: Motion[] = ["punch", "stack", "flip"];
const WIPES: Wipe[] = ["rise", "sweep", "iris"];
/** The last phrase always cascades; the others cycle punch → stack → flip. */
const motionOf = (k: number, n: number): Motion => (k === n - 1 ? "cascade" : CYCLE[k % CYCLE.length]);
const WIPE = 9;
const LEAD = 4;
const lin = (x: number) => x;

type PhraseProps = {
  text: string;
  /** Frames since the phrase started (negative while its wipe is coming in). */
  f: number;
  /** Frames until the phrase ends (for the last one, the end of the intro). */
  end: number;
  fg: string;
  hi: string;
  onHi: string;
  outline: boolean;
  L: ClapyLayout;
};

/** Scale punch: the phrase hits at 190 % and snaps to size, with outline echoes and a burst of streaks. */
function Punch({ text, f, fg, L }: PhraseProps) {
  const { box, u, isPortrait } = L;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const KEY = "condensed";
  const { size, lines } = fitBlock(text.toUpperCase(), KEY, box.width * 0.86, box.height * (isPortrait ? 0.5 : 0.62), {
    max: 460 * u,
    lineHeight: 0.98,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = capHeightOf(KEY, size);
  const gap = 0.12 * size;
  const blockH = lines.length * capH + (lines.length - 1) * gap;
  const top = cy - blockH / 2;
  const blockW = Math.max(...lines.map((l) => textWidth(l, KEY, size)));
  const HIT = 2;
  if (f < HIT) return null;
  const sc = mix(1.9, 1, EASE.out(progress(f, HIT, 7, lin))) * mix(1, 1.07, EASE.out(progress(f, HIT + 7, 40, lin)));
  const sh = shake(f, [HIT + 1], 16 * u, "kt-punch", 2.5, 0.014);

  const block = (scale: number, style: CSSProperties, key: string) => (
    <AbsoluteFill key={key} style={{ transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}rad) scale(${scale})`, transformOrigin: `${cx}px ${cy}px` }}>
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            ...fontCss(KEY, size),
            position: "absolute",
            left: cx,
            top: top + i * (capH + gap) - capTopOf(KEY, size),
            transform: "translateX(-50%)",
            ...style,
          }}
        >
          {line}
        </div>
      ))}
    </AbsoluteFill>
  );

  // Streaks burst out of an ellipse around the words.
  const ep = progress(f, HIT + 1, 12, lin);
  const rx = blockW / 2 + 40 * u;
  const ry = blockH / 2 + 50 * u;
  const streaks =
    ep > 0 && ep < 1
      ? Array.from({ length: 14 }, (_, i) => {
          const a = (i / 14) * Math.PI * 2 + rr(`kt-st-${i}`, -0.15, 0.15);
          const r0 = mix(1, 1.35, EASE.out(ep));
          const len = mix(90, 10, EASE.out(ep)) * u;
          const x0 = cx + Math.cos(a) * rx * r0;
          const y0 = cy + Math.sin(a) * ry * r0;
          return <line key={i} x1={x0} y1={y0} x2={x0 + Math.cos(a) * len} y2={y0 + Math.sin(a) * len} stroke={fg} strokeWidth={7 * u} strokeLinecap="round" />;
        })
      : null;

  return (
    <>
      {[0, 1].map((e) => {
        const p = progress(f, HIT + 1 + e * 3, 14, lin);
        if (p <= 0 || p >= 1) return null;
        return block(sc * mix(1, 1.45 + e * 0.35, EASE.out(p)), { color: "transparent", WebkitTextStroke: `${Math.max(2, size * 0.012)}px ${fg}`, opacity: (1 - p) * 0.8 }, `echo-${e}`);
      })}
      <svg width={L.width} height={L.height} style={{ position: "absolute", inset: 0 }}>
        {streaks}
      </svg>
      {block(sc, { color: fg }, "main")}
    </>
  );
}

/** Slide stack: one word per line, each sliding in from alternating sides while the stack recenters. */
function Stack({ text, f, fg, hi, onHi, L }: PhraseProps) {
  const { box, u, width, height } = L;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const KEY = "display800";
  const words = text.split(/\s+/).filter(Boolean);
  const lines = words.length <= 4 ? words : fitBlock(text, KEY, box.width, box.height, { max: 1000, maxLines: 4 }).lines;
  const PITCH = 1.12;
  const widest = Math.max(...lines.map((l) => textWidth(l, KEY, 1)));
  const size = Math.min((box.width * 0.78) / widest, (box.height * 0.74) / (lines.length * PITCH), 270 * u);
  const capH = capHeightOf(KEY, size);
  const pitch = PITCH * size;
  const at = (j: number) => 1 + j * 3.5;
  const count = lines.reduce((c, _, j) => c + EASE.inOut(progress(f, at(j), 8, lin)), 0);
  const blockTop = cy - (Math.max(count, 1) * pitch - (pitch - capH)) / 2;
  const last = lines.length - 1;

  return (
    <>
      {lines.map((line, j) => {
        const e = EASE.out(progress(f, at(j), 10, lin));
        if (f < at(j)) return null;
        const dir = j % 2 === 0 ? -1 : 1;
        const lineW = textWidth(line, KEY, size);
        const capTop = blockTop + j * pitch;
        const shift = dir * (1 - e) * (box.width / 2 + lineW / 2 + 60 * u);
        const style: CSSProperties = {
          ...fontCss(KEY, size),
          position: "absolute",
          left: cx - lineW / 2,
          top: capTop - capTopOf(KEY, size),
          transform: `translateX(${shift}px) skewX(${dir * (1 - e) * 14}deg)`,
        };
        if (j !== last || lines.length < 2) return <div key={j} style={{ ...style, color: fg }}>{line}</div>;
        // The last word gets a highlight block that sweeps in behind it.
        const bp = EASE.out(progress(f, at(j) + 5, 9, lin));
        const padX = 0.16 * size;
        const bx = cx - lineW / 2 - padX;
        const bw = lineW + padX * 2;
        const by = capTop - 0.17 * size;
        const bh = capH + 0.42 * size;
        const xL = dir > 0 ? bx + bw * (1 - bp) : bx;
        const xR = dir > 0 ? bx + bw : bx + bw * bp;
        return (
          <div key={j}>
            {bp > 0 && <div style={{ position: "absolute", left: xL, top: by, width: xR - xL, height: bh, backgroundColor: hi }} />}
            <div style={{ ...style, color: fg }}>{line}</div>
            {bp > 0 && (
              <AbsoluteFill style={{ clipPath: `inset(${by}px ${width - xR}px ${height - by - bh}px ${xL}px)` }}>
                <div style={{ ...style, color: onHi }}>{line}</div>
              </AbsoluteFill>
            )}
          </div>
        );
      })}
    </>
  );
}

/** Rotate-in: words flip up from their baseline one by one while the whole line straightens. */
function Flip({ text, f, fg, hi, outline, L }: PhraseProps) {
  const { box, u, isPortrait } = L;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const KEY = "display700";
  const { size, lines } = fitBlock(text, KEY, box.width * 0.84, box.height * (isPortrait ? 0.46 : 0.5), {
    max: 250 * u,
    lineHeight: 1.15,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = capHeightOf(KEY, size);
  const gap = 0.4 * size;
  const blockH = lines.length * capH + (lines.length - 1) * gap;
  const top = cy - blockH / 2;
  const space = textWidth(" ", KEY, size);
  const total = lines.reduce((a, l) => a + l.split(" ").length, 0);
  const tilt = (1 - EASE.out(progress(f, 0, 20, lin))) * -7;
  let wi = 0;
  return (
    <AbsoluteFill style={{ transform: `rotate(${tilt}deg)`, transformOrigin: `${cx}px ${cy}px` }}>
      {lines.map((line, li) => (
        <div
          key={li}
          style={{
            ...fontCss(KEY, size),
            position: "absolute",
            left: cx,
            top: top + li * (capH + gap) - capTopOf(KEY, size),
            transform: "translateX(-50%)",
            display: "flex",
            gap: space,
            perspective: 1400 * u,
            color: fg,
          }}
        >
          {line.split(" ").map((w, k) => {
            const i = wi++;
            const e = progress(f, 1 + i * 3, 13, lin);
            const isLast = i === total - 1 && total > 1;
            const lastStyle: CSSProperties = isLast
              ? outline
                ? { color: "transparent", WebkitTextStroke: `${Math.max(2, size * 0.028)}px ${fg}` }
                : { color: hi }
              : {};
            return (
              <span
                key={k}
                style={{
                  display: "inline-block",
                  transform: `translateY(${(1 - EASE.out(e)) * 0.25 * size}px) rotateX(${(1 - EASE.back(e)) * -95}deg)`,
                  transformOrigin: "50% 80%",
                  opacity: clamp(e * 5),
                  ...lastStyle,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      ))}
    </AbsoluteFill>
  );
}

/** Fall (accelerating), land with squash, then two small bounces. 0 = start height, 1 = landed. */
function dropBounce(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < 0.5) return (t / 0.5) ** 2;
  const q = (t - 0.5) / 0.5;
  return 1 - 0.09 * Math.abs(Math.sin(q * Math.PI * 2)) * (1 - q);
}

const CAS_STEP = 1.1;
const CAS_DUR = 13;

/** Letter cascade: letters drop in with stretch, squash and bounce; a rule draws under them; they fall out. */
function Cascade({ text, f, end, fg, hi, L }: PhraseProps) {
  const { box, u, height, isPortrait } = L;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const KEY = "display800";
  const { size, lines } = fitBlock(text, KEY, box.width * 0.88, box.height * (isPortrait ? 0.42 : 0.5), {
    max: 290 * u,
    lineHeight: 1.12,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = capHeightOf(KEY, size);
  const gap = 0.37 * size;
  const blockH = lines.length * capH + (lines.length - 1) * gap;
  const top = cy - blockH / 2;
  const nLetters = lines.join("").length;
  const OUT = end - 13;
  const ruleAt = 1 + (nLetters - 1) * CAS_STEP + CAS_DUR * 0.5 + 3;
  const ruleIn = EASE.out(progress(f, ruleAt, 12, lin));
  const ruleOut = EASE.in(progress(f, OUT, 9, lin));
  const ruleW = Math.max(...lines.map((l) => textWidth(l, KEY, size))) * ruleIn * (1 - ruleOut);
  const ruleY = top + blockH + 0.3 * size;
  let idx = 0;
  return (
    <>
      {lines.map((line, li) => {
        const capTop = top + li * (capH + gap);
        return (
          <div
            key={li}
            style={{
              ...fontCss(KEY, size),
              position: "absolute",
              left: cx,
              top: capTop - capTopOf(KEY, size),
              transform: "translateX(-50%)",
              display: "flex",
              color: fg,
            }}
          >
            {letters(line).map((ch, k) => {
              const i = idx++;
              const t0 = 1 + i * CAS_STEP;
              const pp = clamp((f - t0) / CAS_DUR);
              const fall = Math.min(1, pp / 0.5);
              const land = t0 + CAS_DUR * 0.5;
              const sq = f >= land ? wobble(f - land, 0.2, 2.2, 1.3) : -0.16 * fall;
              const drop = capTop + size * 1.5;
              const out = EASE.in(progress(f, OUT + i * 0.5, 10, lin));
              const y = -drop * (1 - dropBounce(pp)) + out * (height - capTop + size);
              const r = rr(`kt-cas-${i}`, -28, 28) * (1 - EASE.inOut(fall)) + out * rr(`kt-cao-${i}`, -40, 40);
              return (
                <span
                  key={k}
                  style={{
                    display: "inline-block",
                    opacity: pp > 0 ? 1 : 0,
                    transform: `translateY(${y}px) rotate(${r}deg) scale(${1 + sq * 0.5}, ${1 - sq})`,
                    transformOrigin: "50% 75%",
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        );
      })}
      {ruleW > 0 && <div style={{ position: "absolute", left: cx - ruleW / 2, top: ruleY, width: ruleW, height: Math.max(6 * u, 0.055 * size), backgroundColor: hi }} />}
    </>
  );
}

const RENDER: Record<Motion, (p: PhraseProps) => ReactNode> = { punch: Punch, stack: Stack, flip: Flip, cascade: Cascade };

/** Clip-path of a wipe at progress w (0 hidden → 1 full frame). */
function wipeClip(kind: Wipe, w: number, L: ClapyLayout): string | undefined {
  const { width, height, box } = L;
  if (w >= 1) return undefined;
  if (kind === "rise") {
    const T = height * 0.16;
    const base = (height + T) * (1 - w);
    return `polygon(0px ${base}px, ${width}px ${base - T}px, ${width}px ${height}px, 0px ${height}px)`;
  }
  const diag = Math.hypot(width, height);
  if (kind === "sweep") return halfPlane(width, height, Math.PI + 0.22, mix(-diag / 2, diag / 2, w), "behind");
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const R = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
  return `circle(${w * R}px at ${cx}px ${cy}px)`;
}

/** Three or four short phrases, each with its own motion; the background flips between them. */
export function KineticType({ phrases, sound }: KineticTypeProps) {
  const frame = useCurrentFrame();
  const L = useClapy();
  const { width, box, u, ut, palette: p, durationInFrames: D } = L;
  const duo = p.kind === "duo";
  const items = phrases.map((s) => s.trim()).filter(Boolean);
  const list = items.length ? items : [" "];
  const n = list.length;
  const seg = D / (n - 1 + 2);
  const startOf = (k: number) => Math.round(k * seg);
  const wipeAt = (k: number) => startOf(k) - LEAD;
  const wipeOf = (k: number): Wipe => WIPES[(k - 1) % WIPES.length];
  const wipeP = (k: number) => (k === 0 ? 1 : EASE.snap(progress(frame, wipeAt(k), WIPE, lin)));

  // Only the layers that can be seen: the last fully wiped one and the ones coming in.
  let base = 0;
  for (let k = 1; k < n; k++) if (frame >= wipeAt(k) + WIPE) base = k;
  const shown: number[] = [];
  for (let k = base; k < n; k++) {
    if (k > base && frame < wipeAt(k) - 3) break;
    shown.push(k);
  }

  const chromeIn = progress(frame, 0, 10) * (1 - progress(frame, D - 10, 9, EASE.in));
  const label = (k: number) => `${String(k + 1).padStart(2, "0")}/${String(n).padStart(2, "0")}`;
  const segGap = 14 * u;
  const segW = (box.width - segGap * (n - 1)) / n;

  return (
    <AbsoluteFill style={{ backgroundColor: pairAt(p, base).bg, overflow: "hidden" }}>
      {shown.map((k) => {
        const { bg, fg } = pairAt(p, k);
        const motion = motionOf(k, n);
        const a1 = accentAt(p, k + 1);
        const hi = !duo && contrasts(a1, bg, 0.08) ? a1 : fg;
        const onHi = onColor(p, hi);
        const end = k === n - 1 ? D - startOf(k) : startOf(k + 1) - startOf(k);
        // Push the content in the direction of the next wipe while it covers this one.
        const next = k < n - 1 ? wipeP(k + 1) : 0;
        const nextKind = k < n - 1 ? wipeOf(k + 1) : "rise";
        const push =
          nextKind === "rise"
            ? `translateY(${-next * 0.09 * L.height}px)`
            : nextKind === "sweep"
              ? `translateX(${-next * 0.1 * width}px)`
              : `scale(${1 - next * 0.14})`;
        const band = !duo && k > 0 ? accentAt(p, k + 2) : null;
        const Phrase = RENDER[motion];
        return (
          <AbsoluteFill key={k}>
            {band && <AbsoluteFill style={{ backgroundColor: band, clipPath: wipeClip(wipeOf(k), clamp(wipeP(k) * 1.16), L) }} />}
            <AbsoluteFill style={{ backgroundColor: bg, clipPath: k === 0 ? undefined : wipeClip(wipeOf(k), wipeP(k), L) }}>
              <AbsoluteFill style={{ transform: push, transformOrigin: `${box.x + box.width / 2}px ${box.y + box.height / 2}px` }}>
                <Phrase text={list[k]} f={frame - startOf(k)} end={end} fg={fg} hi={hi} onHi={onHi} outline={duo} L={L} />
              </AbsoluteFill>
              {/* Chrome: counter and progress segments, in this layer's colors so they stay put while the background flips. */}
              <div style={{ ...fontCss("mono700", 24 * ut, 0.12), position: "absolute", left: box.x, top: box.y - capTopOf("mono700", 24 * ut), color: fg, opacity: chromeIn }}>
                {label(k)}
              </div>
              {n > 1 &&
                list.map((_, j) => {
                  const fill = j < k ? 1 : j > k ? 0 : clamp((frame - startOf(k)) / Math.max(1, end - (k === n - 1 ? 12 : 0)));
                  const x = box.x + j * (segW + segGap);
                  const y = box.y + box.height - 6 * u;
                  return (
                    <div key={j} style={{ position: "absolute", left: x, top: y, width: segW, height: 6 * u, backgroundColor: alpha(fg, 0.25), opacity: chromeIn }}>
                      <div style={{ width: `${fill * 100}%`, height: "100%", backgroundColor: fg }} />
                    </div>
                  );
                })}
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}

      {list.map((text, k) => {
        const s = startOf(k);
        const motion = motionOf(k, n);
        const nWords = text.split(/\s+/).filter(Boolean).length;
        return (
          <Fragment key={k}>
            {k > 0 && <Sfx name="swoosh" at={Math.max(0, wipeAt(k) - 4)} volume={0.4} enabled={sound} />}
            {motion === "punch" && <Sfx name="hit" at={s + 2} volume={0.6} enabled={sound} />}
            {motion === "stack" &&
              Array.from({ length: Math.min(4, nWords) }, (_, j) => <Sfx key={j} name="click" at={Math.round(s + 1 + j * 3.5 + 6)} volume={0.4} enabled={sound} />)}
            {motion === "flip" && <Sfx name="swish-up" at={s} volume={0.35} enabled={sound} />}
            {motion === "cascade" &&
              Array.from({ length: Math.min(6, Math.ceil(text.length / 2)) }, (_, j) => (
                <Sfx key={j} name="pop" at={Math.round(s + 1 + j * 2 * CAS_STEP + CAS_DUR * 0.5)} volume={0.25} enabled={sound} />
              ))}
            {motion === "cascade" && <Sfx name="ding" at={Math.round(s + 1 + (text.length - 1) * CAS_STEP + CAS_DUR * 0.5 + 3)} volume={0.35} enabled={sound} />}
          </Fragment>
        );
      })}
    </AbsoluteFill>
  );
}

export const kineticTypeEntry = defineEntry<KineticTypeProps>({
  id: "intro-kinetic-type",
  category: "intros",
  title: "Tipografía cinética",
  description:
    "Tres o cuatro frases cortas, cada una con su propio movimiento (golpe de escala, pila deslizante, giro y cascada de letras), mientras el fondo cambia de color entre frase y frase.",
  component: KineticType,
  defaultProps: {
    phrases: ["Ideas", "que se mueven", "a tu ritmo", "¡Arrancamos!"],
    sound: true,
  },
  propsDoc: {
    phrases:
      "Frases cortas, en orden. La última siempre cae en cascada; las demás rotan entre golpe de escala, pila (una palabra por línea) y giro. Funciona mejor con 3 o 4 frases de 1 a 3 palabras.",
    sound: "Si suenan los golpes, los barridos y la caída de las letras.",
  },
  durationInFrames: 144,
  stillFrame: 52,
  palette: "rosa-negro",
  sounds: ["hit", "swoosh", "click", "swish-up", "pop", "ding"],
  tags: ["intro", "tipografía", "kinetic", "frases", "ritmo", "energía"],
  tips: [
    "Las frases se reparten la duración: si sumás frases, alargá el video para que cada una respire.",
    "En la pila, la última palabra va resaltada en un bloque: poné ahí la palabra clave.",
    "Con paletas multicolor cada frase toma un acento distinto y aparece una franja de color delante de cada barrido.",
  ],
});
