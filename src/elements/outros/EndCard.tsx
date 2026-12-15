import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { capHeightOf, capTopOf, clamp, fitBlock, fontCss, hump, textWidth, wobble } from "../intros/_shared";
import { ICON } from "./_shared";

export type EndCardProps = {
  title: string;
  kicker: string;
  cta: string;
  ctaDone: string;
  slots: string[];
  sound: boolean;
};

const lin = (x: number) => x;
const RATIO = 16 / 9;
const KEY = "display800";

type Rect = { x: number; y: number; w: number; h: number };

/** End card: thanks title, a subscribe button that gets clicked, and two placeholders for next videos. */
export function EndCard({ title, kicker, cta, ctaDone, slots, sound }: EndCardProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isLandscape, isPortrait, durationInFrames: D } = useClapy();
  const duo = p.kind === "duo";
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const labels = (slots.length ? slots : [""]).slice(0, 2);
  const nSlots = labels.length;
  const kText = kicker.trim().toUpperCase();

  // Sizes that do not depend on the layout.
  const kSize = 24 * ut;
  const kCap = kText ? capHeightOf("mono700", kSize) : 0;
  const ctaSize = 40 * ut;
  const pillH = ctaSize * 2.2;
  const iconS = ctaSize * 1.15;
  const padX = ctaSize * 1.05;
  const ctaW = (t: string) => padX * 2 + iconS + ctaSize * 0.45 + textWidth(t, "ui800", ctaSize);
  const slotGap = 40 * u;

  // Layout: text left and slots right in landscape; one centered column otherwise.
  let align: "left" | "center" = "center";
  let size: number;
  let lines: string[];
  let x0 = cx;
  let top: number;
  let g1: number;
  let g2: number;
  const rects: Rect[] = [];
  let pill: { x: number; y: number };
  if (isLandscape) {
    align = "left";
    const slotH = Math.min((box.height * 0.94 - slotGap * (nSlots - 1)) / nSlots, (box.width * 0.5) / RATIO, box.height * 0.46);
    const slotW = slotH * RATIO;
    const leftW = box.width - slotW - 90 * u;
    ({ size, lines } = fitBlock(title, KEY, leftW, box.height * 0.5, { max: 150 * ut, lineHeight: 1.1, maxLines: 3 }));
    const capH = capHeightOf(KEY, size);
    const titleH = lines.length * capH + (lines.length - 1) * 0.36 * size;
    g1 = kText ? Math.max(30 * u, 0.36 * size) : 0;
    g2 = Math.max(60 * u, 0.55 * size);
    const total = kCap + g1 + titleH + g2 + pillH;
    top = cy - total / 2;
    x0 = box.x;
    pill = { x: box.x, y: top + kCap + g1 + titleH + g2 };
    const sTop = cy - (nSlots * slotH + (nSlots - 1) * slotGap) / 2;
    labels.forEach((_, j) => rects.push({ x: box.x + box.width - slotW, y: sTop + j * (slotH + slotGap), w: slotW, h: slotH }));
  } else {
    ({ size, lines } = fitBlock(title, KEY, box.width * 0.92, box.height * (isPortrait ? 0.2 : 0.22), { max: 140 * ut, lineHeight: 1.1, maxLines: 3 }));
    const capH = capHeightOf(KEY, size);
    const titleH = lines.length * capH + (lines.length - 1) * 0.36 * size;
    g1 = kText ? Math.max(28 * u, 0.36 * size) : 0;
    g2 = Math.max(56 * u, 0.55 * size);
    const g3 = 56 * u;
    const fixed = kCap + g1 + titleH + g2 + g3 + pillH;
    const budget = box.height - fixed;
    let slotW: number;
    let slotH: number;
    let blockH: number;
    if (isPortrait) {
      slotH = Math.min((budget - slotGap * (nSlots - 1)) / nSlots, (box.width * 0.92) / RATIO);
      slotW = slotH * RATIO;
      blockH = nSlots * slotH + (nSlots - 1) * slotGap;
    } else {
      slotW = Math.min((box.width - slotGap * (nSlots - 1)) / nSlots, budget * RATIO);
      slotH = slotW / RATIO;
      blockH = slotH;
    }
    const total = fixed + blockH;
    top = cy - total / 2;
    const sTop = top + kCap + g1 + titleH + g2;
    labels.forEach((_, j) =>
      rects.push(
        isPortrait
          ? { x: cx - slotW / 2, y: sTop + j * (slotH + slotGap), w: slotW, h: slotH }
          : { x: cx - (nSlots * slotW + (nSlots - 1) * slotGap) / 2 + j * (slotW + slotGap), y: sTop, w: slotW, h: slotH },
      ),
    );
    pill = { x: cx, y: sTop + blockH + g3 };
  }
  const capH = capHeightOf(KEY, size);
  const titleTop = top + kCap + g1;

  // Timeline.
  const KICK0 = 2;
  const TITLE0 = 4;
  const SLOT0 = 14;
  const PILL0 = 26;
  const CLICK = 72;
  const EXIT = D - 18;
  const exitK = EASE.in(progress(frame, EXIT, 8, lin));

  // Colors.
  const titleColor = (i: number) => (!duo && i === lines.length - 1 && lines.length > 1 ? accentAt(p, 0) : p.ink);
  const ctaBg = duo ? p.ink : accentAt(p, 0);
  const ctaFg = onColor(p, ctaBg);
  const bar = duo ? p.ink : accentAt(p, 1);

  // The button: pops in, the bell rings twice, a cursor clicks it and it flips to "done".
  const done = frame >= CLICK + 2;
  const wE = EASE.out(progress(frame, CLICK + 2, 12, lin));
  const pillW = mix(ctaW(cta), ctaW(ctaDone), wE);
  const pin = EASE.back(progress(frame, PILL0, 12, lin));
  const pout = EASE.in(progress(frame, EXIT + 6, 9, lin));
  const press = hump(frame, CLICK, 7);
  const pillScale = pin * (1 - pout) * (1 - 0.08 * press);
  const pillCx = align === "left" ? pill.x + pillW / 2 : pill.x;
  const pillCy = pill.y + pillH / 2;
  const ring = wobble(frame - (PILL0 + 14), 22, 2.6, 1.15) + wobble(frame - (PILL0 + 32), 22, 2.6, 1.15);
  const check = EASE.out(progress(frame, CLICK + 4, 10, lin));

  // Cursor path: comes in from the bottom right, clicks, leaves.
  const cIn = EASE.inOut(progress(frame, CLICK - 22, 20, lin));
  const cOut = EASE.in(progress(frame, CLICK + 24, 14, lin));
  const target = { x: pillCx + ctaW(cta) * 0.22, y: pillCy + pillH * 0.12 };
  const from = { x: width + 60 * u, y: Math.min(height + 40 * u, target.y + height * 0.4) };
  const to = { x: width + 80 * u, y: height + 120 * u };
  const cur =
    cOut > 0
      ? { x: mix(target.x, to.x, cOut), y: mix(target.y, to.y, cOut) }
      : { x: mix(from.x, target.x, cIn), y: mix(from.y, target.y, cIn) - Math.sin(Math.PI * cIn) * 70 * u };
  const curS = (58 * u) / 24;
  const curScale = 1 - 0.16 * hump(frame, CLICK - 1, 6);
  const clickT = progress(frame, CLICK, 12, lin);

  const kChars = Math.floor(Math.max(0, frame - KICK0 - 4) * 1.4);
  const kBar = EASE.out(progress(frame, KICK0, 8, lin));
  const kLeft = align === "left" ? x0 : cx - (62 * u + textWidth(kText, "mono700", kSize, 0.18)) / 2;
  const rad = 22 * u;

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {/* Kicker */}
      {kText && (
        <div style={{ opacity: 1 - exitK }}>
          <div style={{ position: "absolute", left: kLeft, top: top + kCap / 2 - 3 * u, width: 44 * u * kBar, height: 6 * u, backgroundColor: bar }} />
          <div style={{ ...fontCss("mono700", kSize, 0.18), position: "absolute", left: kLeft + 62 * u, top: top - capTopOf("mono700", kSize), color: alpha(p.ink, 0.75) }}>
            {kText.slice(0, kChars)}
          </div>
        </div>
      )}

      {/* Title lines rise out of masks */}
      {lines.map((line, i) => {
        const capTop = titleTop + i * (capH + 0.36 * size);
        const lp = EASE.out(progress(frame, TITLE0 + i * 4, 16, lin));
        const out = EASE.in(progress(frame, EXIT + i * 2, 10, lin));
        const maskTop = capTop - 0.32 * size;
        const maskH = capH + 0.32 * size + 0.3 * size;
        const lw = textWidth(line, KEY, size);
        const left = align === "left" ? x0 : cx - lw / 2;
        return (
          <div key={i} style={{ position: "absolute", left: left - 0.1 * size, top: maskTop, width: lw + 0.2 * size, height: maskH, overflow: "hidden" }}>
            <div
              style={{
                ...fontCss(KEY, size),
                position: "absolute",
                left: 0.1 * size,
                top: capTop - maskTop - capTopOf(KEY, size),
                transform: `translateY(${(1 - lp) * maskH + out * maskH}px)`,
                color: titleColor(i),
              }}
            >
              {line}
            </div>
          </div>
        );
      })}

      {/* Placeholder slots for the next videos */}
      {rects.map((s, j) => {
        const t0 = SLOT0 + j * 6;
        const e = EASE.out(progress(frame, t0, 14, lin));
        if (e <= 0) return null;
        const out = EASE.in(progress(frame, EXIT + 3 + j * 3, 10, lin));
        const sc = mix(0.86, 1, e) * mix(1, 0.86, out);
        const playP = EASE.back(progress(frame, t0 + 7, 12, lin));
        const R = s.h * 0.13;
        const playBg = duo ? p.ink : accentAt(p, j + 1);
        const lSize = Math.max(18 * ut, Math.min(s.h * 0.065, 26 * ut));
        const pad = s.h * 0.08;
        const label = labels[j].toUpperCase();
        const lChars = Math.floor(Math.max(0, frame - t0 - 6) * 1.3);
        const sweep = ((frame - t0 + j * 14) % 66) / 36;
        const bars = EASE.out(progress(frame, t0 + 10, 14, lin));
        return (
          <div key={j} style={{ position: "absolute", left: s.x, top: s.y, width: s.w, height: s.h, transform: `scale(${sc})`, opacity: clamp(e * 1.6) * (1 - out) }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: rad, backgroundColor: alpha(p.ink, 0.06), overflow: "hidden" }}>
              {sweep < 1 && (
                <div
                  style={{
                    position: "absolute",
                    top: -s.h * 0.5,
                    height: s.h * 2,
                    width: s.w * 0.16,
                    left: mix(-0.35, 1.2, EASE.inOut(sweep)) * s.w,
                    transform: "rotate(18deg)",
                    backgroundColor: alpha(p.ink, 0.06),
                  }}
                />
              )}
              {[0.5, 0.3].map((w, b) => (
                <div
                  key={b}
                  style={{
                    position: "absolute",
                    left: pad,
                    top: s.h - pad - (2 - b) * s.h * 0.075 + s.h * 0.02,
                    width: s.w * w * bars,
                    height: s.h * 0.045,
                    borderRadius: s.h * 0.03,
                    backgroundColor: alpha(p.ink, b === 0 ? 0.16 : 0.1),
                  }}
                />
              ))}
            </div>
            <svg width={s.w} height={s.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <rect
                x={1.5 * u}
                y={1.5 * u}
                width={s.w - 3 * u}
                height={s.h - 3 * u}
                rx={rad}
                fill="none"
                stroke={alpha(p.ink, 0.5)}
                strokeWidth={3 * u}
                strokeDasharray={`${16 * u} ${11 * u}`}
                strokeDashoffset={-frame * 1.2 * u}
              />
              <g transform={`translate(${s.w / 2} ${s.h / 2}) scale(${playP})`}>
                <circle r={R} fill={playBg} />
                <path d={`M${-0.3 * R} ${-0.42 * R} L${-0.3 * R} ${0.42 * R} L${0.48 * R} 0 Z`} fill={onColor(p, playBg)} strokeLinejoin="round" />
              </g>
            </svg>
            {label && (
              <div style={{ position: "absolute", left: pad, top: pad, display: "flex", alignItems: "center", gap: lSize * 0.6 }}>
                <div style={{ width: lSize * 0.55, height: lSize * 0.55, backgroundColor: duo ? p.ink : accentAt(p, j + 1), transform: `scale(${playP})` }} />
                <div style={{ ...fontCss("mono700", lSize, 0.14), color: p.ink }}>{label.slice(0, lChars)}</div>
              </div>
            )}
          </div>
        );
      })}

      {/* Pulses after the click */}
      {[0, 1].map((k) => {
        const t = progress(frame, CLICK + 2 + k * 9, 20, lin);
        if (t <= 0 || t >= 1) return null;
        const d = EASE.out(t) * 46 * u;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: pillCx - pillW / 2 - d,
              top: pillCy - pillH / 2 - d,
              width: pillW + 2 * d,
              height: pillH + 2 * d,
              borderRadius: pillH / 2 + d,
              border: `${3 * u}px solid ${ctaBg}`,
              boxSizing: "border-box",
              opacity: (1 - t) * 0.7,
            }}
          />
        );
      })}

      {/* The button */}
      {pillScale > 0.001 && (
        <div
          style={{
            position: "absolute",
            left: pillCx - pillW / 2,
            top: pill.y,
            width: pillW,
            height: pillH,
            borderRadius: pillH / 2,
            backgroundColor: done ? p.paper : ctaBg,
            border: done ? `${3 * u}px solid ${p.ink}` : undefined,
            boxSizing: "border-box",
            transform: `scale(${pillScale})`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: ctaSize * 0.45,
            overflow: "hidden",
          }}
        >
          <svg width={iconS} height={iconS} viewBox="0 0 24 24" style={{ overflow: "visible", flexShrink: 0 }}>
            {done ? (
              <polyline
                points={ICON.check}
                fill="none"
                stroke={duo ? p.ink : accentAt(p, 0)}
                strokeWidth={3.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="24 24"
                strokeDashoffset={24 * (1 - check)}
              />
            ) : (
              <g transform={`rotate(${ring} 12 3)`}>
                <path d={ICON.bell} fill={ctaFg} />
                <path d={ICON.clapper} fill={ctaFg} transform={`translate(${-ring * 0.04} 0)`} />
              </g>
            )}
          </svg>
          <div style={{ ...fontCss("ui800", ctaSize), color: done ? p.ink : ctaFg }}>{done ? ctaDone : cta}</div>
        </div>
      )}

      {/* Cursor */}
      {cIn > 0 && cOut < 1 && (
        <>
          {clickT > 0 && clickT < 1 && (
            <div
              style={{
                position: "absolute",
                left: cur.x - 40 * u * EASE.out(clickT),
                top: cur.y - 40 * u * EASE.out(clickT),
                width: 80 * u * EASE.out(clickT),
                height: 80 * u * EASE.out(clickT),
                borderRadius: "50%",
                border: `${3 * u}px solid ${p.ink}`,
                boxSizing: "border-box",
                opacity: 1 - clickT,
              }}
            />
          )}
          <svg
            width={24 * curS}
            height={24 * curS}
            viewBox="0 0 24 24"
            style={{ position: "absolute", left: cur.x - 3 * curS, top: cur.y - 2 * curS, overflow: "visible", transform: `scale(${curScale})`, transformOrigin: `${3 * curS}px ${2 * curS}px` }}
          >
            <path d={ICON.cursor} fill={p.ink} stroke={p.paper} strokeWidth={1.6} strokeLinejoin="round" />
          </svg>
        </>
      )}

      <Sfx name="swoosh" at={1} volume={0.35} enabled={sound} />
      {rects.map((_, j) => (
        <Sfx key={j} name="pop" at={SLOT0 + j * 6 + 9} volume={0.35} enabled={sound} />
      ))}
      <Sfx name="pop" at={PILL0 + 2} volume={0.45} enabled={sound} />
      <Sfx name="tick" at={PILL0 + 14} volume={0.3} enabled={sound} />
      <Sfx name="tick" at={PILL0 + 32} volume={0.3} enabled={sound} />
      <Sfx name="click" at={CLICK} volume={0.7} enabled={sound} />
      <Sfx name="ding" at={CLICK + 4} volume={0.4} enabled={sound} />
      <Sfx name="swoosh" at={EXIT} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

export const endCardEntry = defineEntry<EndCardProps>({
  id: "outro-end-card",
  category: "outros",
  title: "Placa final",
  description:
    "Placa de cierre con «Gracias por mirar», un botón de suscripción que un cursor aprieta y dos espacios marcados para los videos sugeridos. Al costado en horizontal, apilado en vertical.",
  component: EndCard,
  defaultProps: {
    title: "Gracias por mirar",
    kicker: "Fin del episodio",
    cta: "Suscribite",
    ctaDone: "Suscripto",
    slots: ["Próximo video", "Mirá también"],
    sound: true,
  },
  propsDoc: {
    title: "Título grande de cierre.",
    kicker: "Línea chica en mono arriba del título. Vacío para no mostrarla.",
    cta: "Texto del botón antes del clic.",
    ctaDone: "Texto del botón después del clic.",
    slots: "Etiquetas de los espacios para videos (uno o dos). Los espacios quedan vacíos para poner encima las tarjetas de la plataforma.",
    sound: "Si suenan las entradas, la campanita, el clic y el «ding».",
  },
  durationInFrames: 180,
  stillFrame: 64,
  palette: "naranja-tinta",
  sounds: ["swoosh", "pop", "tick", "click", "ding"],
  tags: ["cierre", "placa final", "suscribite", "pantalla final", "videos sugeridos"],
  tips: [
    "Pensada para la pantalla final de YouTube: alargá la duración (de 5 a 20 segundos) y ubicá las tarjetas de video sobre los recuadros punteados.",
    "Todo sale en los últimos 18 cuadros: si la alargás, el cierre se mantiene quieto más tiempo y la salida queda al final.",
  ],
});
