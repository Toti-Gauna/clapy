import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { capHeightOf, capTopOf, clamp, fitBlock, fontCss, hump, letters, rr, textWidth, wobble } from "../intros/_shared";
import { ICON } from "./_shared";

export type FollowCtaProps = {
  title: string;
  handle: string;
  sound: boolean;
};

const lin = (x: number) => x;
const KEY = "display800";
type Kind = "play" | "bell" | "heart";
const KINDS: Kind[] = ["play", "bell", "heart"];

/** "Follow me" call to action: a bouncy title, a handle pill and three icon buttons that light up one by one. */
export function FollowCta({ title, handle, sound }: FollowCtaProps) {
  const frame = useCurrentFrame();
  const { box, u, ut, palette: p, isLandscape, isPortrait, durationInFrames: D } = useClapy();
  const duo = p.kind === "duo";
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const hText = handle.trim();

  // Layout: text block and buttons side by side in landscape; one centered column otherwise.
  const ROW_GAP = 0.26;
  let Bd: number;
  let size: number;
  let lines: string[];
  let align: "left" | "center";
  let x0: number;
  let top: number;
  let rowX: number;
  let rowY: number;
  let hSize: number;
  const pillOf = (s: number) => ({ h: s * 2.2, w: textWidth(hText, "mono700", s, 0.02) + s * 2.4 });
  if (isLandscape) {
    Bd = Math.min(190 * u, (box.width * 0.42) / (3 + 2 * ROW_GAP));
    const rowW = 3 * Bd + 2 * ROW_GAP * Bd;
    const colGap = 120 * u;
    ({ size, lines } = fitBlock(title, KEY, box.width - rowW - colGap, box.height * 0.36, { max: 230 * ut, lineHeight: 1.1, maxLines: 2 }));
    hSize = clamp(size * 0.24, 34 * ut, 54 * ut);
    const titleW = Math.max(...lines.map((l) => textWidth(l, KEY, size)));
    const pill = pillOf(hSize);
    const leftW = Math.max(titleW, hText ? pill.w : 0);
    const titleH = lines.length * capHeightOf(KEY, size) + (lines.length - 1) * 0.36 * size;
    const leftH = titleH + (hText ? 0.62 * size + pill.h : 0);
    x0 = cx - (leftW + colGap + rowW) / 2;
    align = "left";
    top = cy - leftH / 2;
    rowX = x0 + leftW + colGap;
    rowY = cy - Bd / 2;
  } else {
    Bd = Math.min(240 * u, (box.width * 0.9) / (3 + 2 * ROW_GAP));
    ({ size, lines } = fitBlock(title, KEY, box.width * 0.9, box.height * (isPortrait ? 0.2 : 0.24), { max: 230 * ut, lineHeight: 1.1, maxLines: 2 }));
    hSize = clamp(size * 0.24, 34 * ut, 54 * ut);
    const pill = pillOf(hSize);
    const titleH = lines.length * capHeightOf(KEY, size) + (lines.length - 1) * 0.36 * size;
    const total = titleH + (hText ? 0.62 * size + pill.h : 0) + 90 * u + Bd;
    x0 = cx;
    align = "center";
    top = cy - total / 2;
    rowX = cx - (3 * Bd + 2 * ROW_GAP * Bd) / 2;
    rowY = top + total - Bd;
  }
  const capH = capHeightOf(KEY, size);
  const titleH = lines.length * capH + (lines.length - 1) * 0.36 * size;
  const pill = pillOf(hSize);
  const pillY = top + titleH + 0.62 * size;
  const pillX = align === "left" ? x0 : cx - pill.w / 2;

  // Timeline.
  const T0 = 2;
  const STEP = 2.2;
  const nLetters = lines.join("").length;
  const ZIG = T0 + nLetters * STEP + 4;
  const PILL0 = 14;
  const BTN = (j: number) => 22 + j * 5;
  const ACT = (j: number) => 52 + j * 14;
  const RING2 = ACT(2) + 30;
  const EXIT = D - 16;

  const accent = duo ? p.ink : accentAt(p, 0);
  const fillOf = (j: number) => (duo ? p.ink : accentAt(p, j));

  // Title letters pop with a little rotation; they drop out at the end.
  let idx = 0;
  const titleEls = lines.map((line, li) => {
    const lw = textWidth(line, KEY, size);
    const left = align === "left" ? x0 : cx - lw / 2;
    return (
      <div key={li} style={{ ...fontCss(KEY, size), position: "absolute", left, top: top + li * (capH + 0.36 * size) - capTopOf(KEY, size), display: "flex", color: p.ink }}>
        {letters(line).map((ch, k) => {
          const i = idx++;
          const e = progress(frame, T0 + i * STEP, 12, lin);
          const out = EASE.in(progress(frame, EXIT + i * 0.8, 9, lin));
          const pin = EASE.back(e);
          return (
            <span
              key={k}
              style={{
                display: "inline-block",
                opacity: clamp(e * 4) * (1 - out),
                transform: `translateY(${(1 - pin) * 0.45 * size + out * 0.4 * size}px) rotate(${(1 - pin) * rr(`fc-r-${i}`, -16, 16)}deg) scale(${mix(0.4, 1, pin)})`,
                transformOrigin: "50% 80%",
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
    );
  });

  // Zigzag underline under the last line, drawn on.
  const lastW = textWidth(lines[lines.length - 1], KEY, size);
  const zw = Math.min(lastW * 0.62, 520 * u);
  const zx = align === "left" ? x0 + 0.02 * size : cx - zw / 2;
  const zy = top + titleH + 0.2 * size;
  const amp = Math.max(5 * u, 0.045 * size);
  const period = Math.max(18 * u, 0.15 * size);
  const segs = Math.max(2, Math.round(zw / (period / 2)));
  const zPts = Array.from({ length: segs + 1 }, (_, i) => `${zx + (i * zw) / segs},${zy + (i % 2 ? amp : -amp)}`).join(" ");
  const zLen = segs * Math.hypot(zw / segs, 2 * amp);
  const zIn = EASE.out(progress(frame, ZIG, 12, lin));
  const zOut = EASE.in(progress(frame, EXIT, 8, lin));

  // Handle pill.
  const pIn = EASE.back(progress(frame, PILL0, 12, lin));
  const pOut = EASE.in(progress(frame, EXIT + 4, 9, lin));
  const hChars = Math.floor(Math.max(0, frame - PILL0 - 6) * 1.3);

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {titleEls}
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {zIn > 0 && (
          <polyline
            points={zPts}
            fill="none"
            stroke={accent}
            strokeWidth={Math.max(5 * u, 0.035 * size)}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={`${zLen} ${zLen}`}
            strokeDashoffset={zLen * (1 - zIn) - zLen * zOut}
          />
        )}
      </svg>

      {hText && pIn > 0 && (
        <div
          style={{
            position: "absolute",
            left: pillX,
            top: pillY,
            width: pill.w,
            height: pill.h,
            borderRadius: pill.h / 2,
            border: `${3 * u}px solid ${p.ink}`,
            boxSizing: "border-box",
            transform: `scale(${pIn * (1 - pOut)})`,
            transformOrigin: align === "left" ? "0% 50%" : "50% 50%",
          }}
        >
          <div style={{ ...fontCss("mono700", hSize, 0.02), position: "absolute", left: hSize * 1.2 - 3 * u, top: (pill.h - 6 * u - capHeightOf("mono700", hSize)) / 2 - capTopOf("mono700", hSize), color: p.ink }}>
            {[...hText.slice(0, hChars)].map((ch, k) => (
              <span key={k} style={{ color: k === 0 && ch === "@" ? accent : p.ink }}>
                {ch}
              </span>
            ))}
            {hChars < hText.length && frame >= PILL0 + 6 && (
              <span style={{ display: "inline-block", width: hSize * 0.12, height: capHeightOf("mono700", hSize) * 1.2, backgroundColor: accent, marginLeft: hSize * 0.08, verticalAlign: "baseline" }} />
            )}
          </div>
        </div>
      )}

      {KINDS.map((kind, j) => {
        const bx = rowX + j * Bd * (1 + ROW_GAP) + Bd / 2;
        const by = rowY + Bd / 2;
        const inP = EASE.back(progress(frame, BTN(j), 12, lin));
        const out = EASE.in(progress(frame, EXIT + (2 - j) * 2, 9, lin));
        const act = EASE.out(progress(frame, ACT(j), 8, lin));
        const fill = fillOf(j);
        const iconColor = act > 0.5 ? onColor(p, fill) : p.ink;
        const press = hump(frame, ACT(j) - 1, 6);
        const beat = kind === "heart" ? 0.22 * hump(frame, ACT(j) + 2, 7) + 0.14 * hump(frame, ACT(j) + 9, 7) : 0;
        const swing = kind === "bell" ? wobble(frame - ACT(j), 26, 3, 1.1) + wobble(frame - RING2, 20, 3, 1.1) : 0;
        const s = inP * (1 - out) * (1 - 0.1 * press);
        if (s <= 0.001) return null;
        const R = Bd / 2;
        const ic = Bd * 0.46;
        const ringP = kind === "play" ? progress(frame, ACT(j) + 2, 14, lin) : 0;
        const ringFade = 1 - progress(frame, ACT(j) + 18, 8, lin);
        const pulses = kind === "bell" ? [ACT(j) + 2, ACT(j) + 10, RING2 + 2] : [];
        return (
          <svg key={kind} width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <g transform={`translate(${bx} ${by}) scale(${s})`}>
              {pulses.map((t0, k) => {
                const t = progress(frame, t0, 18, lin);
                if (t <= 0 || t >= 1) return null;
                return <circle key={k} r={R + EASE.out(t) * 56 * u} fill="none" stroke={fill} strokeWidth={4 * u} opacity={(1 - t) * 0.8} />;
              })}
              {kind === "heart" &&
                Array.from({ length: 10 }, (_, k) => {
                  const t = progress(frame, ACT(j) + 3, 14, lin);
                  if (t <= 0 || t >= 1) return null;
                  const a = (k / 10) * Math.PI * 2 + 0.3;
                  const d = R + 14 * u + EASE.out(t) * 60 * u;
                  return <circle key={k} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={(k % 2 ? 6 : 9) * u * (1 - t)} fill={duo ? p.ink : accentAt(p, k + 1)} />;
                })}
              {ringP > 0 && ringFade > 0 && (
                <circle
                  r={R + 12 * u}
                  fill="none"
                  stroke={fill}
                  strokeWidth={5 * u}
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * (R + 12 * u)} ${2 * Math.PI * (R + 12 * u)}`}
                  strokeDashoffset={2 * Math.PI * (R + 12 * u) * (1 - EASE.inOut(ringP))}
                  transform="rotate(-90)"
                  opacity={ringFade}
                />
              )}
              <circle r={R - 2 * u} fill="none" stroke={p.ink} strokeWidth={4 * u} />
              {act > 0 && <circle r={(R + 0.5 * u) * act} fill={fill} />}
              <g transform={`scale(${(ic / 24) * (1 + beat)}) rotate(${swing} 0 -9) translate(-12 -12)`}>
                {kind === "play" && <path d={ICON.play} fill={iconColor} stroke={iconColor} strokeWidth={1.6} strokeLinejoin="round" transform="translate(0.8 0)" />}
                {kind === "bell" && (
                  <>
                    <path d={ICON.bell} fill={iconColor} />
                    <path d={ICON.clapper} fill={iconColor} transform={`translate(${-swing * 0.05} 0)`} />
                  </>
                )}
                {kind === "heart" && (
                  <path d={ICON.heart} fill={act > 0.5 ? iconColor : "none"} stroke={iconColor} strokeWidth={2.2} strokeLinejoin="round" />
                )}
              </g>
            </g>
          </svg>
        );
      })}

      {Array.from({ length: Math.ceil(nLetters / 2) }, (_, i) => (
        <Sfx key={`t${i}`} name="tick" at={Math.round(T0 + i * STEP * 2 + 3)} volume={0.18} enabled={sound} />
      ))}
      {KINDS.map((_, j) => (
        <Sfx key={`b${j}`} name="pop" at={BTN(j) + 2} volume={0.4} enabled={sound} />
      ))}
      <Sfx name="click" at={ACT(0)} volume={0.6} enabled={sound} />
      <Sfx name="ding" at={ACT(1) + 1} volume={0.4} enabled={sound} />
      <Sfx name="pop" at={ACT(2) + 1} volume={0.5} enabled={sound} />
      <Sfx name="sparkle" at={ACT(2) + 3} volume={0.3} enabled={sound} />
      <Sfx name="tick" at={RING2} volume={0.3} enabled={sound} />
      <Sfx name="swoosh" at={EXIT} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

export const followCtaEntry = defineEntry<FollowCtaProps>({
  id: "outro-follow-cta",
  category: "outros",
  title: "Seguime",
  description:
    "Llamado a seguir la cuenta: el título rebota letra por letra, aparece el usuario en una píldora y tres botones (reproducir, campanita y corazón) se encienden uno por uno.",
  component: FollowCta,
  defaultProps: { title: "Seguime", handle: "@martinasol", sound: true },
  propsDoc: {
    title: "Título grande (una o dos palabras).",
    handle: "Usuario o dirección que aparece en la píldora. Vacío para no mostrarla.",
    sound: "Si suenan las letras, los botones, el clic, la campanita y el corazón.",
  },
  durationInFrames: 150,
  stillFrame: 100,
  palette: "cian-negro",
  sounds: ["tick", "pop", "click", "ding", "sparkle", "swoosh"],
  tags: ["cierre", "seguime", "redes", "suscribite", "campanita", "me gusta"],
  tips: [
    "Sirve para cerrar reels y shorts: en vertical todo se apila en una columna centrada.",
    "Los íconos son genéricos (no son logos de plataformas), así que funciona para cualquier red.",
  ],
});
