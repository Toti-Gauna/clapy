import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { capTopOf, fitBlock, fontCss, halfPlane, hazard, textWidth } from "./_shared";

export type StripesIntroProps = {
  title: string;
  label: string;
  sound: boolean;
};

const IN = 30;
const OUT = 26;

/** Hazard-tape stripes sweep across and leave the title framed by two tapes; they exit the other way. */
export function StripesIntro({ title, label, sound }: StripesIntroProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isPortrait, durationInFrames: D } = useClapy();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const stripeA = p.kind === "duo" ? p.ink : accentAt(p, 1);
  const stripeB = p.paper;
  const sw = 44 * u;

  // Curtain geometry: a slanted band wider than the frame.
  const theta = (isPortrait ? 8 : 14) * (Math.PI / 180);
  const diag = Math.hypot(width, height);
  const bw = diag * 1.1;
  const L = diag * 3;
  const pIn = EASE.inOut(progress(frame, 0, IN, (x) => x));
  const leadIn = mix(-diag / 2, diag / 2 + bw, pIn);
  const trailIn = leadIn - bw;
  const exitStart = D - OUT - 3;
  const pOut = EASE.inOut(progress(frame, exitStart, OUT, (x) => x));
  const leadOut = mix(diag / 2, -diag / 2 - bw, pOut);
  const trailOut = leadOut + bw;
  const exiting = frame >= exitStart;
  const curtain = exiting ? { from: leadOut, to: trailOut } : { from: trailIn, to: leadIn };
  const showCurtain = (exiting ? pOut < 1 : pIn < 1) && (exiting || frame >= 0);
  const titleClip = exiting ? halfPlane(width, height, theta, leadOut, "behind") : pIn < 1 ? halfPlane(width, height, theta, trailIn, "behind") : undefined;
  const cleared = exiting && pOut >= 1;

  // Title block framed by two tapes.
  const { size, lines } = fitBlock(title.toUpperCase(), "condensed", box.width * 0.9, box.height * (isPortrait ? 0.42 : 0.48), {
    max: 300 * u,
    lineHeight: 0.98,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = 0.86 * size;
  const lineGap = 0.11 * size;
  const blockH = lines.length * capH + (lines.length - 1) * lineGap;
  const tapeH = Math.max(58 * u, Math.min(size * 0.3, 96 * u));
  const tapeGap = Math.max(40 * u, size * 0.26);
  const top = cy - blockH / 2;
  const tapeTop = top - tapeGap - tapeH;
  const tapeBottom = top + blockH + tapeGap;
  const tapeIn = EASE.out(progress(frame, IN - 12, 16, (x) => x));
  const tapeOut = EASE.in(progress(frame, exitStart - 4, 14, (x) => x));
  const labelText = label.toUpperCase();
  const labelSize = Math.max(26 * ut, Math.min(tapeH * 0.42, 40 * ut));
  const labelW = textWidth(labelText, "mono700", labelSize, 0.28) - 0.28 * labelSize;
  const drift = 1 + progress(frame, IN, 90, EASE.out) * 0.025;

  const tape = (y: number, dir: 1 | -1) => (
    <div
      style={{
        position: "absolute",
        left: dir * (tapeIn < 1 ? (1 - tapeIn) * -width : 0) + dir * tapeOut * width,
        top: y,
        width,
        height: tapeH,
        ...hazard(stripeA, stripeB, sw * 0.5),
        backgroundPosition: `${dir * frame * 3 * u}px 0`,
        borderTop: `${3 * u}px solid ${p.ink}`,
        borderBottom: `${3 * u}px solid ${p.ink}`,
        boxSizing: "border-box",
      }}
    />
  );

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {!cleared && (
        <AbsoluteFill style={{ clipPath: titleClip }}>
          <AbsoluteFill style={{ transform: `scale(${drift})` }}>
            {lines.map((line, li) => {
              const slide = (1 - EASE.out(progress(frame, IN * 0.45 + li * 3, 18, (x) => x))) * -90 * u;
              return (
                <div
                  key={li}
                  style={{
                    ...fontCss("condensed", size),
                    position: "absolute",
                    left: cx,
                    top: top + li * (capH + lineGap) - capTopOf("condensed", size),
                    transform: `translateX(calc(-50% + ${slide}px))`,
                    color: p.ink,
                  }}
                >
                  {line}
                </div>
              );
            })}
          </AbsoluteFill>
          {tape(tapeTop, 1)}
          {tape(tapeBottom, -1)}
          {labelText && (
            <div
              style={{
                position: "absolute",
                left: cx - labelW / 2 - labelSize * 0.9,
                top: tapeTop + tapeH / 2 - labelSize * 0.95,
                height: labelSize * 1.9,
                paddingLeft: labelSize * 0.9,
                paddingRight: labelSize * 0.9,
                display: "flex",
                alignItems: "center",
                backgroundColor: p.paper,
                border: `${3 * u}px solid ${p.ink}`,
                boxSizing: "border-box",
                transform: `scale(${EASE.back(progress(frame, IN - 2, 12, (x) => x)) * (1 - tapeOut)})`,
              }}
            >
              <div style={{ ...fontCss("mono700", labelSize, 0.28), color: p.ink, marginRight: "-0.28em" }}>{labelText}</div>
            </div>
          )}
        </AbsoluteFill>
      )}
      {showCurtain && (
        <div style={{ position: "absolute", left: width / 2 - L / 2, top: height / 2 - L / 2, width: L, height: L, transform: `rotate(${theta}rad)` }}>
          <div
            style={{
              position: "absolute",
              left: L / 2 + curtain.from,
              top: 0,
              width: curtain.to - curtain.from,
              height: L,
              ...hazard(stripeA, stripeB, sw),
              backgroundPosition: `${frame * 6 * u}px 0`,
            }}
          />
          {[curtain.from, curtain.to - 16 * u].map((x, k) => (
            <div key={k} style={{ position: "absolute", left: L / 2 + x, top: 0, width: 16 * u, height: L, backgroundColor: p.ink }} />
          ))}
        </div>
      )}
      <Sfx name="whoosh" at={0} volume={0.55} enabled={sound} />
      <Sfx name="hit" at={Math.round(IN * 0.62)} volume={0.55} enabled={sound} />
      <Sfx name="swoosh" at={IN - 10} volume={0.4} enabled={sound} />
      <Sfx name="pop" at={IN} volume={0.45} enabled={sound} />
      <Sfx name="whoosh" at={exitStart - 4} volume={0.5} enabled={sound} />
    </AbsoluteFill>
  );
}

export const stripesIntroEntry = defineEntry<StripesIntroProps>({
  id: "intro-stripes",
  category: "intros",
  title: "Cinta de peligro",
  description:
    "Un telón de rayas diagonales, como cinta de obra, cruza la pantalla y deja el título enmarcado entre dos cintas con un cartelito; al final las rayas vuelven y se van para el otro lado.",
  component: StripesIntro,
  defaultProps: { title: "Prohibido aburrirse", label: "Nuevo video", sound: true },
  propsDoc: {
    title: "Título en mayúsculas condensadas (se acomoda en una a tres líneas).",
    label: "Cartel chico en mono sobre la cinta de arriba. Vacío para no mostrarlo.",
    sound: "Si suenan los barridos del telón, el golpe del título y el cartel.",
  },
  durationInFrames: 120,
  stillFrame: 48,
  palette: "amarillo-negro",
  sounds: ["whoosh", "hit", "swoosh", "pop"],
  tags: ["intro", "rayas", "cinta", "peligro", "amarillo", "afiche"],
  tips: [
    "Su paleta natural es «amarillo-negro»; en paletas multicolor las rayas usan el segundo acento.",
    "Sirve para avisos, «en construcción», reglas o advertencias con humor.",
    "Entra y sale sola: pegala antes del contenido sin transición extra.",
  ],
});
