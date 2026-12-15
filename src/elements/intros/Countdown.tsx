import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, luminance, mix, pairAt, progress, Sfx, useClapy } from "../../system";
import { capTopOf, clamp, fitBlock, fontCss, textWidth } from "./_shared";

export type CountdownProps = {
  from: number;
  title: string;
  subtitle: string;
  sound: boolean;
};

const STEP = 24;

/** Film-leader countdown: a ring sweeps around Anton numbers, ticks light up, a flash cuts to the title. */
export function Countdown({ from, title, subtitle, sound }: CountdownProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isPortrait } = useClapy();
  const n = clamp(Math.round(from || 3), 1, 9);
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const F = n * STEP; // flash
  const i = Math.min(n - 1, Math.floor(frame / STEP));
  const t = frame - i * STEP;
  const num = n - i;
  const pair = pairAt(p, i);
  const bg = frame < F ? pair.bg : p.paper;
  const fg = frame < F ? pair.fg : p.ink;
  const accent = p.kind === "duo" ? fg : accentAt(p, i + 1) === bg ? fg : accentAt(p, i + 1);
  const R = Math.min(box.width, box.height) * 0.34;
  const sweep = clamp(t / STEP);
  const ang = -Math.PI / 2 + sweep * Math.PI * 2;
  const punch = EASE.out(progress(t, 0, 8, (x) => x));
  const numSize = (R * 1.15) / 0.86;
  const numStr = String(num);
  const numW = textWidth(numStr, "condensed", numSize);
  const pie = (() => {
    if (sweep <= 0.001) return "";
    const x = cx + Math.cos(ang) * R;
    const y = cy + Math.sin(ang) * R;
    return `M ${cx} ${cy} L ${cx} ${cy - R} A ${R} ${R} 0 ${sweep > 0.5 ? 1 : 0} 1 ${x} ${y} Z`;
  })();
  const circ = 2 * Math.PI * R;

  // After the flash: the title.
  const { size: tSize, lines } = fitBlock(title, "display800", box.width * 0.86, box.height * 0.42, {
    max: 170 * u,
    lineHeight: 1.1,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = 0.75 * tSize;
  const gap = 0.32 * tSize;
  const subSize = Math.max(24 * ut, Math.min(tSize * 0.22, 40 * ut));
  const blockH = lines.length * capH + (lines.length - 1) * gap + (subtitle ? subSize * 2 : 0);
  const tTop = cy - blockH / 2;
  const flash = frame >= F && frame < F + 4 ? 1 - (frame - F) / 4 : 0;
  const shock = progress(frame, F, 16, EASE.out);
  const diag = Math.hypot(width, height);

  return (
    <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
      {frame < F && (
        <>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            <line x1={0} x2={width} y1={cy} y2={cy} stroke={alpha(fg, 0.22)} strokeWidth={2 * u} />
            <line x1={cx} x2={cx} y1={0} y2={height} stroke={alpha(fg, 0.22)} strokeWidth={2 * u} />
            <circle cx={cx} cy={cy} r={R * 0.62} fill="none" stroke={alpha(fg, 0.18)} strokeWidth={2 * u} />
            {pie && <path d={pie} fill={alpha(accent, 0.16)} />}
            <circle cx={cx} cy={cy} r={R} fill="none" stroke={alpha(fg, 0.2)} strokeWidth={10 * u} />
            <circle
              cx={cx}
              cy={cy}
              r={R}
              fill="none"
              stroke={accent}
              strokeWidth={10 * u}
              strokeDasharray={`${circ} ${circ}`}
              strokeDashoffset={circ * (1 - sweep)}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
            <line x1={cx} y1={cy} x2={cx + Math.cos(ang) * R} y2={cy + Math.sin(ang) * R} stroke={fg} strokeWidth={3 * u} />
            {Array.from({ length: 60 }, (_, k) => {
              const a = -Math.PI / 2 + (k / 60) * Math.PI * 2;
              const major = k % 5 === 0;
              const r1 = R + 24 * u;
              const r2 = r1 + (major ? 26 : 13) * u;
              const passed = k / 60 <= sweep;
              const glow = passed ? clamp(1 - (sweep - k / 60) * 4) : 0;
              return (
                <line
                  key={k}
                  x1={cx + Math.cos(a) * r1}
                  y1={cy + Math.sin(a) * r1}
                  x2={cx + Math.cos(a) * r2}
                  y2={cy + Math.sin(a) * r2}
                  stroke={glow > 0 ? accent : fg}
                  strokeWidth={(major ? 4 : 2.5) * u}
                  opacity={mix(major ? 0.5 : 0.28, 1, glow)}
                />
              );
            })}
          </svg>
          <div
            style={{
              ...fontCss("condensed", numSize),
              position: "absolute",
              left: cx - numW / 2,
              top: cy - capTopOf("condensed", numSize) - (0.86 * numSize) / 2,
              color: fg,
              transform: `scale(${mix(1.45, 1, punch)})`,
              opacity: clamp(t / 2 + 0.3),
            }}
          >
            {numStr}
          </div>
          <div style={{ ...fontCss("mono700", 26 * ut, 0.18), position: "absolute", left: box.x, top: box.y, color: fg }}>
            T-{String(num).padStart(2, "0")}
          </div>
          <div
            style={{
              position: "absolute",
              left: box.x + box.width - 20 * u,
              top: box.y + 4 * u,
              width: 20 * u,
              height: 20 * u,
              borderRadius: "50%",
              backgroundColor: accent,
              opacity: Math.floor(frame / 8) % 2 === 0 ? 1 : 0.2,
            }}
          />
        </>
      )}

      {frame >= F && (
        <>
          <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
            <circle cx={cx} cy={cy} r={mix(R, diag * 0.7, shock)} fill="none" stroke={accentAt(p, 0)} strokeWidth={mix(14, 2, shock) * u} opacity={1 - shock} />
          </svg>
          {lines.map((line, li) => {
            const lp = EASE.out(progress(frame, F + 1 + li * 3, 22, (x) => x));
            return (
              <div
                key={li}
                style={{
                  ...fontCss("display800", tSize, mix(0.18, 0, lp)),
                  position: "absolute",
                  left: cx,
                  top: tTop + li * (capH + gap) - capTopOf("display800", tSize),
                  transform: `translateX(-50%) scale(${mix(1.18, 1, lp)})`,
                  color: p.ink,
                  opacity: clamp(lp * 2),
                  paddingLeft: `${mix(0.18, 0, lp)}em`,
                }}
              >
                {line}
              </div>
            );
          })}
          {subtitle && (
            <div
              style={{
                ...fontCss("mono700", subSize, 0.22),
                position: "absolute",
                left: cx,
                top: tTop + lines.length * capH + (lines.length - 1) * gap + subSize * 1.1,
                transform: `translate(-50%, ${(1 - EASE.out(progress(frame, F + 10, 14, (x) => x))) * 16 * u}px)`,
                paddingLeft: "0.22em",
                color: alpha(p.ink, 0.8),
                opacity: progress(frame, F + 10, 10),
              }}
            >
              {subtitle.toUpperCase()}
            </div>
          )}
          <AbsoluteFill style={{ backgroundColor: luminance(p.ink) > luminance(p.paper) ? p.ink : p.paper, opacity: flash }} />
        </>
      )}

      {Array.from({ length: n }, (_, k) => (
        <Sfx key={k} name="tick" at={k * STEP} volume={0.7} enabled={sound} />
      ))}
      {Array.from({ length: n }, (_, k) => (
        <Sfx key={`c${k}`} name="click" at={k * STEP + STEP / 2} volume={0.3} enabled={sound} />
      ))}
      <Sfx name="riser" at={Math.max(0, F - 64)} volume={0.4} enabled={sound} />
      <Sfx name="impact" at={F} volume={0.7} enabled={sound} />
    </AbsoluteFill>
  );
}

export const countdownEntry = defineEntry<CountdownProps>({
  id: "intro-countdown",
  category: "intros",
  title: "Cuenta regresiva",
  description:
    "Cuenta 3-2-1 de película: un anillo barre el dial, las marcas se encienden a su paso y cada número entra con un golpe; termina en un destello que deja el título.",
  component: Countdown,
  defaultProps: { from: 3, title: "Empezamos", subtitle: "En vivo desde el estudio", sound: true },
  propsDoc: {
    from: "Desde qué número cuenta (1 a 9). Cada número dura 24 cuadros; sumá 24 cuadros a la duración por cada número extra.",
    title: "Título que aparece después del destello.",
    subtitle: "Línea en mono debajo del título. Vacío para no mostrarla.",
    sound: "Si suenan los ticks de cada número, la subida y el golpe final.",
  },
  durationInFrames: 120,
  stillFrame: 34,
  palette: "crema-tinta",
  sounds: ["tick", "click", "riser", "impact"],
  tags: ["intro", "cuenta regresiva", "3 2 1", "dial", "película", "en vivo"],
  tips: [
    "Perfecta antes de un vivo, un lanzamiento o un reto. Con «crema-tinta» parece un líder de película.",
    "En paletas dúo el fondo se invierte en cada número; en multicolor recorre los acentos.",
  ],
});
