import { useMemo } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { alpha, EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { computeWordLayout, fontSpec, fontStyle, tokenize, useFontsReady } from "../text/_shared";
import { beatLen, capMetrics, clamp, glyphWidths, hump, readableAccent } from "./_shared";

export type ScrambleProps = {
  text: string;
  /** Small label above the text, in mono. Empty to hide it. */
  label: string;
  font: "mono" | "display";
  bpm: number;
  sound: boolean;
};

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>?";
const LINE = 1.22;
const T0 = 4;
/** Frames the whole text takes to show up scrambled, left to right. */
const SHOW = 12;
/** Width of the scanning bar, in characters. */
const BAR = 2.6;
/** Room the corner brackets take on each side of the text, in u. */
const BRACKET = 62;

type Cell = { ch: string; x: number; y: number; w: number; line: number };

/** Characters cycle through random glyphs and lock in from left to right behind a scanning bar. */
export function Scramble({ text, label, font: fontName, bpm, sound }: ScrambleProps) {
  const frame = useCurrentFrame();
  const { box, u, ut, fps, palette, font: fonts, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const font = fontName === "display" ? fontSpec("display", true, { tracking: 0 }) : fontSpec("mono", true, { weight: 700, tracking: 0 });
  const m = capMetrics(font.family);
  const { words, breaks } = tokenize(text);
  const hasLabel = String(label ?? "").trim().length > 0;
  const hudSize = 24 * ut;

  const layout = computeWordLayout(
    {
      words,
      breaks,
      font,
      // Leave room on both sides for the corner brackets.
      maxWidth: box.width * (isPortrait ? 1 : isSquare ? 0.9 : 0.84) - 2 * BRACKET * u,
      maxHeight: box.height * (isPortrait ? 0.56 : 0.6),
      lineHeight: LINE,
      maxSize: (fontName === "display" ? 150 : 170) * ut,
      balance: true,
      noWrapMin: (fontName === "display" ? 150 : 170) * ut * 0.6,
    },
    ready,
  );
  const { size } = layout;

  // Cells: every character (spaces too) with its position; lines left-aligned in a centered block.
  const { cells, blockW, blockH } = useMemo(() => {
    const out: Cell[] = [];
    let widest = 0;
    layout.lines.forEach((line, li) => {
      const str = line.items.map((i) => words[i].toUpperCase()).join(" ");
      const chars = [...str];
      const ws = glyphWidths(chars, font, ready).map((w) => (w * size) / 100);
      let x = 0;
      chars.forEach((ch, k) => {
        out.push({ ch, x, y: li * LINE * size, w: ws[k], line: li });
        x += ws[k];
      });
      widest = Math.max(widest, x);
    });
    return { cells: out, blockW: widest, blockH: layout.lines.length * LINE * size };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(layout.lines), JSON.stringify(words), size, ready, fontName]);

  const hudGap = 26 * u;
  // A long label shrinks to fit next to the percentage (mono: 0.6 em per character, plus the tracking).
  const labelChars = [...String(label ?? "")].length;
  const labelRoom = blockW - (0.55 * hudSize + 14 * ut) - (4 * 0.76 * hudSize + 20 * ut);
  const labelSize = Math.min(hudSize, Math.max(0.6 * hudSize, labelRoom / Math.max(1, 0.76 * labelChars)));
  const hudH = hasLabel ? hudSize * 1.2 + hudGap : 0;
  const footH = 26 * u;
  const left = box.x + (box.width - blockW) / 2;
  const top = box.y + (box.height - (blockH + hudH + footH)) / 2 + hudH;

  // Lock schedule on musical subdivisions: half, quarter or eighth of a beat per character.
  const beat = beatLen(bpm, fps);
  const n = cells.length;
  const lockStart = T0 + SHOW;
  const outStart = durationInFrames - 16;
  const budget = Math.max(10, outStart - 30 - lockStart);
  const step = [beat / 2, beat / 4, beat / 8].find((s) => s * n <= budget) ?? budget / Math.max(1, n);
  const lockAt = (j: number) => lockStart + j * step;
  const lockEnd = lockAt(n);
  const front = (frame - lockStart) / step;
  const locked = cells.filter((c, j) => c.ch !== " " && frame >= lockAt(j)).length;
  const total = Math.max(1, cells.filter((c) => c.ch !== " ").length);
  const out = progress(frame, outStart, 14, EASE.in);

  const barColor = readableAccent(palette, 0);
  const onBar = onColor(palette, barColor);
  const dim = palette.kind === "multi" ? alpha(readableAccent(palette, 3), 0.7) : alpha(palette.ink, 0.38);
  const cellTop = (m.capTop - 0.14) * size;
  const cellH = (m.cap + 0.28) * size;
  const lineOff = ((LINE - 1) / 2) * size;

  const glyph = (j: number, f: number, rate: number) => GLYPHS[Math.floor(random(`kin-scr-${j}-${Math.floor(f / rate)}`) * GLYPHS.length)];
  // Width of every random glyph, so a wide one (M, W) is squeezed into a narrow cell instead of
  // spilling over its neighbours (only matters for the proportional display font).
  const glyphW = useMemo(() => {
    const list = [...GLYPHS];
    const ws = glyphWidths(list, font, ready);
    return new Map(list.map((g, k) => [g, ws[k]]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontName, ready]);

  // Corner brackets around the block.
  const brOpen = pop(frame, fps, T0, { damping: 14 }) * (1 - out);
  const brPad = 28 * u;
  const brKick = 1 + 0.5 * hump(frame, lockEnd, 9);
  const arm = 34 * u;
  const thick = Math.max(2, 4 * u);
  const corner = (cx: number, cy: number, sx: number, sy: number, key: string) => (
    <div
      key={key}
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        transform: `translate(${sx * (brKick - 1) * brPad}px, ${sy * (brKick - 1) * brPad}px) scale(${brOpen})`,
        transformOrigin: "0 0",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: sx < 0 ? -arm : 0,
          top: sy < 0 ? -thick : 0,
          width: arm,
          height: thick,
          backgroundColor: palette.ink,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: sx < 0 ? -thick : 0,
          top: sy < 0 ? -arm : 0,
          width: thick,
          height: arm,
          backgroundColor: palette.ink,
        }}
      />
    </div>
  );
  const bx0 = left - brPad;
  const bx1 = left + blockW + brPad;
  const by0 = top - brPad * 0.7;
  const by1 = top + blockH + brPad * 0.4;
  const pct = String(Math.round((100 * locked) / total)).padStart(3, "0");
  const ledOn = frame >= lockEnd || Math.floor(frame / 6) % 2 === 0;

  return (
    <AbsoluteFill>
      {/* HUD: label with a blinking light, and the percentage decoded. */}
      {hasLabel && (
        <div
          style={{
            position: "absolute",
            left,
            top: top - hudH,
            width: blockW,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: fonts.mono,
            fontWeight: 700,
            fontSize: hudSize,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: palette.ink,
            opacity: progress(frame, T0 + 2, 10) * (1 - out),
            whiteSpace: "nowrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 * ut, minWidth: 0, overflow: "hidden" }}>
            <div
              style={{
                width: 0.55 * hudSize,
                height: 0.55 * hudSize,
                flexShrink: 0,
                backgroundColor: ledOn ? barColor : alpha(palette.ink, 0.25),
              }}
            />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", fontSize: labelSize, letterSpacing: 0.16 * labelSize }}>
              {label}
            </span>
          </div>
          <span style={{ flexShrink: 0, marginLeft: 20 * ut, opacity: 0.9 }}>{pct}%</span>
        </div>
      )}
      {/* The text: scrambled glyphs, the scanning bar and the locked characters. */}
      <div style={{ position: "absolute", left, top, width: blockW, height: blockH }}>
        {cells.map((c, j) => {
          const showAt = T0 + (j / Math.max(1, n)) * SHOW;
          if (frame < showAt) return null;
          const outAt = outStart + ((n - 1 - j) / Math.max(1, n)) * 8;
          if (frame >= outAt + 4) return null;
          const isLocked = frame >= lockAt(j) && frame < outAt;
          // Part of this cell under the scanning bar (in cell widths).
          const a = clamp(front - j);
          const b = clamp(front + BAR - j);
          const cover = Math.max(0, b - a);
          const fast = (cover > 0 && !isLocked) || frame >= outAt;
          const ch = c.ch !== " " && !isLocked ? glyph(j, frame, fast ? 1 : 2) : c.ch;
          const barOn = cover > 0 && frame < lockEnd + 6;
          const barFade = 1 - progress(frame, lockEnd, 6);
          const lift = isLocked && frame < lockAt(j) + 2 ? -0.04 * size : 0;
          const squeeze = isLocked ? 1 : Math.min(1, (c.w * 1.04) / Math.max(1, ((glyphW.get(ch) ?? 0) * size) / 100));
          const glyphDiv = (color: string, clip?: string) => (
            <div
              style={{
                ...fontStyle(font, size),
                position: "absolute",
                left: c.x,
                top: c.y + lineOff,
                width: c.w,
                lineHeight: `${size}px`,
                textAlign: "center",
                color,
                transform: lift || squeeze < 1 ? `translateY(${lift}px) scaleX(${squeeze})` : undefined,
                clipPath: clip,
              }}
            >
              {ch}
            </div>
          );
          return (
            <div key={j}>
              {ch !== " " && glyphDiv(isLocked ? palette.ink : dim)}
              {barOn && (
                <div
                  style={{
                    position: "absolute",
                    left: c.x + a * c.w,
                    top: c.y + lineOff + cellTop,
                    width: c.w * cover + 0.5,
                    height: cellH,
                    backgroundColor: barColor,
                    opacity: barFade,
                  }}
                />
              )}
              {/* The part of the glyph under the bar, inverted. */}
              {barOn && ch !== " " && barFade > 0.5 && glyphDiv(onBar, `inset(-20% ${(1 - b) * 100}% -20% ${a * 100}%)`)}
            </div>
          );
        })}
      </div>
      {/* Progress rule under the text. */}
      <div
        style={{
          position: "absolute",
          left,
          top: top + blockH + footH * 0.4,
          width: blockW,
          height: thick,
          backgroundColor: alpha(palette.ink, 0.16),
          opacity: brOpen,
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            backgroundColor: barColor,
            transform: `scaleX(${locked / total})`,
            transformOrigin: "left",
          }}
        />
      </div>
      {corner(bx0, by0, -1, -1, "a")}
      {corner(bx1, by0, 1, -1, "b")}
      {corner(bx0, by1 + footH, -1, 1, "c")}
      {corner(bx1, by1 + footH, 1, 1, "d")}
      <Sfx name="glitch" at={T0} volume={0.4} enabled={sound} />
      {cells.map((c, j) =>
        c.ch !== " " && (step >= 3 || j % 2 === 0) ? (
          <Sfx
            key={j}
            name="tick"
            at={lockAt(j)}
            volume={Math.abs(((lockAt(j) - lockStart) / beat) % 1) < 0.01 ? 0.45 : 0.22}
            enabled={sound}
          />
        ) : null,
      )}
      <Sfx name="pop" at={lockEnd} volume={0.55} enabled={sound} />
      <Sfx name="glitch" at={outStart} volume={0.35} enabled={sound} />
    </AbsoluteFill>
  );
}

export const scrambleEntry = defineEntry<ScrambleProps>({
  id: "kin-scramble",
  category: "kinetic",
  title: "Decodificado",
  description:
    "Los caracteres giran entre signos al azar y se fijan de izquierda a derecha detrás de una barra que escanea, con una etiqueta, un porcentaje y esquinas de visor. Para revelar un nombre, un dato o un mensaje con aire tech.",
  component: Scramble,
  defaultProps: {
    text: "Señal recibida",
    label: "Transmisión 07",
    font: "mono",
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    text: "El texto que se decodifica (va en mayúsculas). Usá \\n para forzar un salto de línea.",
    label: "Etiqueta chica arriba, en mono, con una luz que titila. Vacío para ocultarla junto con el porcentaje.",
    font: "Tipografía: mono (JetBrains Mono, de ancho fijo) o display (Unbounded).",
    bpm: "Pulsos por minuto: los caracteres se fijan en semicorcheas del pulso (o más rápido si el texto es largo).",
    sound: "Si suenan el glitch al aparecer, un tic por carácter fijado y un pop al terminar.",
  },
  durationInFrames: 150,
  stillFrame: 46,
  palette: "cian-negro",
  sounds: ["glitch", "tick", "pop"],
  tags: ["decodificar", "scramble", "hacker", "tech", "revelar", "mono"],
  tips: [
    "Textos de 8 a 30 caracteres: con más, los caracteres se fijan más rápido para entrar en el tiempo.",
    "En mono el texto no se mueve mientras gira; en display cada signo al azar tiene otro ancho y vibra más.",
    "Combina con fondos de grilla o puntos (bg-dots, bg-grid-floor) para un look de interfaz.",
  ],
});
