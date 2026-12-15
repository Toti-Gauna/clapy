import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, pairAt, progress, Sfx, useClapy } from "../../system";
import { capTopOf, clamp, fitBlock, fitSize, fontCss, hazard, shake, textWidth, wobble } from "./_shared";

export type DuoSlamProps = {
  words: string[];
  title: string;
  subtitle: string;
  sound: boolean;
};

const FIRST = 2;
const STEP = 9;
const SLAM = 4;
const BAND = 16;

/** Poster slam: words crash in one by one with strobe flips, a hazard band wipes to the title. */
export function DuoSlam({ words, title, subtitle, sound }: DuoSlamProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isPortrait } = useClapy();
  const list = (words.length ? words : ["SLAM"]).map((w) => w.toUpperCase());
  const n = list.length;
  const impacts = list.map((_, i) => FIRST + i * STEP + SLAM);
  const bandStart = FIRST + n * STEP + 1;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;

  // ---- Slam scene ----------------------------------------------------------------------------
  const i = clamp(Math.floor((frame - FIRST) / STEP), 0, n - 1);
  const t = frame - (FIRST + i * STEP);
  const pair = pairAt(p, i);
  const strobe = frame >= impacts[i] && frame < impacts[i] + 1;
  const bg = frame < FIRST ? p.paper : strobe ? pair.fg : pair.bg;
  const fg = frame < FIRST ? p.ink : strobe ? pair.bg : pair.fg;
  const word = list[i];
  const size = Math.min(fitSize(word, "condensed", box.width * 0.94, Infinity), (box.height * 0.56) / 0.86);
  const scaleAt = (tt: number) => (tt < SLAM ? mix(3.4, 1, EASE.in(clamp(tt / SLAM))) : 1 - wobble(tt - SLAM, 0.06, 1.6, 1.3) + (tt - SLAM) * 0.005);
  const sh = shake(frame, impacts, 18 * u, "slam", 2.5, 0.02);
  const wordStyle = {
    ...fontCss("condensed", size),
    position: "absolute" as const,
    left: cx,
    top: cy - capTopOf("condensed", size) - (0.86 * size) / 2,
    color: fg,
  };

  // ---- Hazard band -----------------------------------------------------------------------------
  const theta = (isPortrait ? 62 : 24) * (Math.PI / 180);
  const dx = Math.cos(theta);
  const dy = Math.sin(theta);
  const diag = Math.hypot(width, height);
  const bw = diag * 0.42;
  const bp = EASE.inOut(progress(frame, bandStart, BAND, (x) => x));
  const lead = mix(-diag / 2 - 20 * u, diag / 2 + bw + 20 * u, bp); // leading edge along the motion axis
  const trail = lead - bw;
  const L = diag * 2;
  const pt = (s: number, k: number) => `${width / 2 + s * dx - k * dy}px ${height / 2 + s * dy + k * dx}px`;
  const behind = `polygon(${pt(trail, -L)}, ${pt(trail, L)}, ${pt(trail - L, L)}, ${pt(trail - L, -L)})`;
  const stripeA = p.kind === "duo" ? p.ink : accentAt(p, 0);
  const stripeW = 46 * u;
  const bandOn = frame >= bandStart && bp < 1;
  const lockOn = frame >= bandStart;

  // ---- Lockup --------------------------------------------------------------------------------
  const lockStart = bandStart + 5;
  const { size: tSize, lines } = fitBlock(title.toUpperCase(), "condensed", box.width * 0.9, box.height * 0.5, {
    max: 330 * u,
    lineHeight: 0.98,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = 0.86 * tSize;
  const lineGap = 0.1 * tSize;
  const sub = subtitle.toUpperCase();
  const subSize = Math.max(26 * ut, Math.min(tSize * 0.15, 46 * ut));
  const subW = textWidth(sub, "mono700", subSize, 0.3);
  const blockH = lines.length * capH + (lines.length - 1) * lineGap + (sub ? subSize * 1.6 + 0.73 * subSize : 0);
  const top = cy - blockH / 2;
  const drift = 1 + progress(frame, lockStart, 80, EASE.out) * 0.03;
  const subVisW = subW - 0.3 * subSize;
  const subLeft = cx - subVisW / 2;
  const subCap = top + lines.length * capH + (lines.length - 1) * lineGap + subSize * 1.6;
  const ruleW = 60 * u * EASE.out(progress(frame, lockStart + 12, 12, (x) => x));

  const counter = `${String(i + 1).padStart(2, "0")}/${String(n).padStart(2, "0")}`;
  const markLen = 34 * u;
  const markW = 4 * u;

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {/* Slam scene */}
      {(!lockOn || bp < 1) && (
        <AbsoluteFill style={{ backgroundColor: bg }}>
          <AbsoluteFill style={{ transform: `translate(${sh.x}px, ${sh.y}px) rotate(${sh.r}rad)` }}>
            {frame >= FIRST &&
              [3, 2, 1, 0].map((g) => {
                const tt = t - g * 0.75;
                if (g > 0 && (t >= SLAM || tt < 0)) return null;
                return (
                  <div
                    key={g}
                    style={{
                      ...wordStyle,
                      transform: `translateX(-50%) scale(${scaleAt(tt)})`,
                      transformOrigin: `50% ${capTopOf("condensed", size) + (0.86 * size) / 2}px`,
                      opacity: g === 0 ? 1 : 0.34 - g * 0.08,
                    }}
                  >
                    {word}
                  </div>
                );
              })}
          </AbsoluteFill>
          {frame >= FIRST && (
            <>
              <div style={{ ...fontCss("mono700", 26 * ut, 0.12), position: "absolute", left: box.x, top: box.y, color: fg }}>{counter}</div>
              <div
                style={{
                  ...fontCss("mono700", 26 * ut, 0.12),
                  position: "absolute",
                  right: width - box.x - box.width,
                  top: box.y,
                  color: fg,
                  opacity: 0.7,
                }}
              >
                {sub || "INTRO"}
              </div>
              <div style={{ position: "absolute", left: box.x, top: box.y + box.height - 6 * u, width: box.width, height: 6 * u, backgroundColor: alpha(fg, 0.22) }} />
              <div
                style={{
                  position: "absolute",
                  left: box.x,
                  top: box.y + box.height - 6 * u,
                  width: box.width * mix(i / n, (i + 1) / n, EASE.out(clamp(t / SLAM))),
                  height: 6 * u,
                  backgroundColor: fg,
                }}
              />
              {[0, 1].map((side) => {
                const k = 1 + 0.25 * Math.max(0, wobble(frame - impacts[i], 1, 2, 0.8));
                const x = side ? box.x + box.width : box.x;
                const y = box.y + 60 * ut;
                return (
                  <div key={side} style={{ position: "absolute", left: x - markLen / 2, top: y, width: markLen, height: markLen, transform: `scale(${k})` }}>
                    <div style={{ position: "absolute", left: 0, top: markLen / 2 - markW / 2, width: markLen, height: markW, backgroundColor: fg }} />
                    <div style={{ position: "absolute", top: 0, left: markLen / 2 - markW / 2, height: markLen, width: markW, backgroundColor: fg }} />
                  </div>
                );
              })}
            </>
          )}
        </AbsoluteFill>
      )}

      {/* Title lockup, revealed behind the band */}
      {lockOn && (
        <AbsoluteFill style={{ backgroundColor: p.paper, clipPath: bp < 1 ? behind : undefined }}>
          <AbsoluteFill style={{ transform: `scale(${drift})` }}>
            {lines.map((line, li) => {
              const lp = EASE.out(progress(frame, lockStart + li * 3, 14, (x) => x));
              const lineTop = top + li * (capH + lineGap);
              return (
                <div
                  key={li}
                  style={{
                    position: "absolute",
                    left: 0,
                    width,
                    top: lineTop - 0.3 * tSize,
                    height: capH + 0.36 * tSize,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      ...fontCss("condensed", tSize),
                      position: "absolute",
                      left: cx,
                      top: 0.3 * tSize - capTopOf("condensed", tSize),
                      transform: `translate(-50%, ${(1 - lp) * (capH + 0.4 * tSize)}px)`,
                      color: p.ink,
                    }}
                  >
                    {line}
                  </div>
                </div>
              );
            })}
            {sub && (
              <div style={{ opacity: progress(frame, lockStart + 10, 8), transform: `translateY(${(1 - EASE.out(progress(frame, lockStart + 10, 12, (x) => x))) * 20 * u}px)` }}>
                <div style={{ ...fontCss("mono700", subSize, 0.3), position: "absolute", left: subLeft, top: subCap - capTopOf("mono700", subSize), color: p.ink }}>{sub}</div>
                {[-1, 1].map((side) => (
                  <div
                    key={side}
                    style={{
                      position: "absolute",
                      left: side < 0 ? subLeft - 20 * u - ruleW : subLeft + subVisW + 20 * u,
                      top: subCap + 0.73 * subSize * 0.5 - 2 * u,
                      height: 4 * u,
                      width: ruleW,
                      backgroundColor: accentAt(p, 0),
                    }}
                  />
                ))}
              </div>
            )}
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* The band itself */}
      {bandOn && (
        <div
          style={{
            position: "absolute",
            left: width / 2 - L / 2,
            top: height / 2 - L / 2,
            width: L,
            height: L,
            transform: `rotate(${theta}rad)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              left: L / 2 + trail,
              top: 0,
              width: bw,
              height: L,
              ...hazard(stripeA, p.paper, stripeW),
              backgroundPosition: `${frame * 9 * u}px 0`,
            }}
          />
          <div style={{ position: "absolute", left: L / 2 + lead - 22 * u, top: 0, width: 22 * u, height: L, backgroundColor: p.ink }} />
          <div style={{ position: "absolute", left: L / 2 + trail, top: 0, width: 10 * u, height: L, backgroundColor: p.ink }} />
        </div>
      )}

      {impacts.map((f, k) => (
        <Sfx key={k} name={k === n - 1 ? "impact" : "hit"} at={f - 1} volume={k === n - 1 ? 0.75 : 0.6} enabled={sound} />
      ))}
      <Sfx name="swoosh" at={bandStart + 1} volume={0.6} enabled={sound} />
      <Sfx name="click" at={lockStart + 10} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

export const duoSlamEntry = defineEntry<DuoSlamProps>({
  id: "intro-duo-slam",
  category: "intros",
  title: "Golpe de afiche",
  description:
    "Palabras enormes en tipografía condensada que caen de a una con destellos que invierten los colores, y una franja de rayas que barre la pantalla hasta dejar el título.",
  component: DuoSlam,
  defaultProps: { words: ["Menos", "ruido.", "Más", "impacto."], title: "Motion que pega", subtitle: "Episodio 01", sound: true },
  propsDoc: {
    words: "Palabras que golpean una tras otra (de 2 a 6 funciona mejor; cortas pegan más).",
    title: "Título final, en mayúsculas condensadas. Se acomoda solo en una a tres líneas.",
    subtitle: "Línea chica en mono debajo del título; también aparece arriba a la derecha durante los golpes.",
    sound: "Si suenan los golpes, el barrido de la franja y el cierre.",
  },
  durationInFrames: 105,
  stillFrame: 28,
  palette: "rojo-negro",
  sounds: ["hit", "impact", "swoosh", "click"],
  tags: ["intro", "afiche", "golpe", "estroboscópico", "condensada", "rayas"],
  tips: [
    "Ideal para cortes rápidos, reels y aperturas con música fuerte: cada palabra dura 9 cuadros (0,3 s), así que ponela sobre el beat.",
    "En paletas dúo invierte papel y tinta en cada golpe; en multicolor recorre los acentos.",
    "Evitá frases largas en «words»: la gracia es una palabra por golpe.",
  ],
});
