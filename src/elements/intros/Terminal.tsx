import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { capTopOf, clamp, fitBlock, fontCss, textWidth } from "./_shared";

export type TerminalProps = {
  command: string;
  lines: string[];
  title: string;
  subtitle: string;
  sound: boolean;
};

const PROMPT = "~/videos $ ";
const SPIN = ["|", "/", "-", "\\"];

type Row = { start: number; end: number; indent: number };

/** Greedy word wrap into rows of at most `cols` characters (continuation rows are indented). */
function wrapRows(text: string, cols: number, indent: number): Row[] {
  const rows: Row[] = [];
  let start = 0;
  while (start < text.length) {
    const ind = rows.length === 0 ? 0 : indent;
    const avail = Math.max(4, cols - ind);
    if (text.length - start <= avail) {
      rows.push({ start, end: text.length, indent: ind });
      break;
    }
    let cut = text.lastIndexOf(" ", start + avail);
    if (cut <= start) cut = start + avail;
    rows.push({ start, end: cut, indent: ind });
    start = cut;
    while (text[start] === " ") start++;
  }
  return rows.length ? rows : [{ start: 0, end: 0, indent: 0 }];
}

/** A terminal types a command, prints its output, then a big title types itself in mono. */
export function Terminal({ command, lines, title, subtitle, sound }: TerminalProps) {
  const frame = useCurrentFrame();
  const { box, u, ut, palette: p, isPortrait, isLandscape, durationInFrames: D } = useClapy();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const duo = p.kind === "duo";
  const accent = duo ? p.ink : accentAt(p, 0);
  const accent2 = duo ? p.ink : accentAt(p, 1);

  // Timeline.
  const T0 = 10;
  const typed = T0 + command.length;
  const ENTER = typed + 4;
  const lineAt = (i: number) => ENTER + 3 + i * 5;
  const lastLine = lineAt(Math.max(0, lines.length - 1));
  const BAR0 = lastLine + 6;
  const BAR1 = BAR0 + 14;
  const OUT = BAR1 + 5;
  const TITLE0 = OUT + 6;

  // Window size and text size (the window hugs its text; narrow frames wrap long lines).
  const prompt = isPortrait ? "$ " : PROMPT;
  const padX = 36 * u;
  const full = prompt + command;
  const outLines = lines.map((l) => `[ok] ${l}`);
  const maxChars = Math.max(full.length + 1, 27, ...outLines.map((l) => l.length));
  const cols = isLandscape ? maxChars : Math.min(maxChars, isPortrait ? 26 : 30);
  const cmdRows = wrapRows(full, cols, prompt.length);
  const outRows = outLines.map((l) => wrapRows(l, cols, 5));
  const cells = clamp(cols - 7, 10, 20);
  const maxW = isLandscape ? Math.min(box.width * 0.8, 1500 * u) : box.width * (isPortrait ? 1 : 0.9);
  const fs = Math.min(38 * ut, (maxW - padX * 2) / (cols * 0.6 + 1));
  const winW = Math.min(maxW, Math.max(cols * 0.6 * fs + padX * 2 + fs, isLandscape ? box.width * 0.5 : 0));
  const lh = fs * 1.55;
  const barH = 56 * u;
  const bodyRows = cmdRows.length + outRows.reduce((a, r) => a + r.length, 0) + 1;
  const winH = barH + padX * 0.9 * 2 + bodyRows * lh - lh * 0.4;
  const winIn = EASE.out(progress(frame, 0, 12, (x) => x));
  const winOut = EASE.in(progress(frame, OUT, 10, (x) => x));
  const winX = cx - winW / 2;
  const winY = cy - winH / 2;

  // The big title (mono).
  const { size: tSize, lines: tLines } = fitBlock(title, "mono700", box.width * 0.9, box.height * 0.42, {
    max: 170 * u,
    lineHeight: 1.15,
    maxLines: isPortrait ? 3 : 2,
  });
  const tCap = 0.73 * tSize;
  const tGap = 0.42 * tSize;
  const subSize = Math.max(24 * ut, Math.min(tSize * 0.24, 38 * ut));
  const tBlockH = tLines.length * tCap + (tLines.length - 1) * tGap + (subtitle ? subSize * 2.2 : 0);
  const tTop = cy - tBlockH / 2;
  const tChars = Math.max(0, Math.floor((frame - TITLE0) / 1.6));
  const totalTitle = tLines.join("").length;
  const titleDone = TITLE0 + totalTitle * 1.6;
  const blink = Math.floor(frame / 8) % 2 === 0;
  const exit = EASE.in(progress(frame, D - 10, 9, (x) => x));

  const typedIdx = prompt.length + clamp(frame - T0, 0, command.length);
  const cursorRow = cmdRows.reduce((at, r, i) => (r.start <= typedIdx ? i : at), 0);
  const progressPct = Math.round(EASE.inOut(progress(frame, BAR0, BAR1 - BAR0, (x) => x)) * 100);
  const filled = Math.round((progressPct / 100) * cells);

  const rowStyle = { ...fontCss("mono400", fs), height: lh, display: "flex", alignItems: "center", color: p.ink };

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      {winOut < 1 && (
        <div
          style={{
            position: "absolute",
            left: winX,
            top: winY,
            width: winW,
            height: winH,
            borderRadius: 22 * u,
            backgroundColor: alpha(p.ink, 0.06),
            border: `${2 * u}px solid ${alpha(p.ink, 0.35)}`,
            boxSizing: "border-box",
            overflow: "hidden",
            opacity: winIn * (1 - winOut),
            transform: `translateY(${(1 - winIn) * 40 * u - winOut * 30 * u}px) scale(${mix(0.94, 1, winIn) * mix(1, 0.9, winOut)})`,
          }}
        >
          <div style={{ height: barH, display: "flex", alignItems: "center", gap: 12 * u, paddingLeft: padX * 0.8, backgroundColor: alpha(p.ink, 0.07), borderBottom: `${2 * u}px solid ${alpha(p.ink, 0.18)}` }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ width: 18 * u, height: 18 * u, borderRadius: "50%", backgroundColor: duo ? alpha(p.ink, 1 - k * 0.3) : accentAt(p, k) }} />
            ))}
            <div style={{ ...fontCss("mono700", 20 * ut, 0.08), color: alpha(p.ink, 0.6), marginLeft: 18 * u }}>zsh — clapy</div>
          </div>
          <div style={{ padding: `${padX * 0.9}px ${padX}px` }}>
            {cmdRows.map((r, ri) => {
              if (ri > cursorRow) return <div key={ri} style={rowStyle} />;
              const from = Math.max(r.start, prompt.length);
              return (
                <div key={ri} style={rowStyle}>
                  {r.start === 0 ? <span style={{ color: accent2 }}>{prompt}</span> : <span>{" ".repeat(r.indent)}</span>}
                  <span>{full.slice(from, Math.min(r.end, typedIdx))}</span>
                  {frame < ENTER && ri === cursorRow && (
                    <span style={{ display: "inline-block", width: fs * 0.6, height: fs * 1.1, backgroundColor: accent, opacity: frame < typed || blink ? 1 : 0 }} />
                  )}
                </div>
              );
            })}
            {outLines.map((l, i) => {
              if (frame < lineAt(i)) return null;
              const isLast = i === lines.length - 1;
              const busy = isLast && frame < BAR1;
              const tag = busy ? `[${SPIN[Math.floor(frame / 2) % 4]}${SPIN[Math.floor(frame / 2 + 2) % 4]}]` : "[ok]";
              return outRows[i].map((r, ri) => (
                <div key={`${i}-${ri}`} style={{ ...rowStyle, opacity: progress(frame, lineAt(i), 2) }}>
                  {ri === 0 && <span style={{ color: accent, fontWeight: 700 }}>{tag}</span>}
                  <span>{ri === 0 ? l.slice(4, r.end) : " ".repeat(r.indent) + l.slice(r.start, r.end)}</span>
                </div>
              ));
            })}
            {frame >= BAR0 && (
              <div style={rowStyle}>
                <span style={{ color: accent }}>[{"#".repeat(filled)}</span>
                <span style={{ color: alpha(p.ink, 0.3) }}>{"-".repeat(cells - filled)}</span>
                <span style={{ color: accent }}>]</span>
                <span> {String(progressPct).padStart(3, " ")}%</span>
              </div>
            )}
          </div>
        </div>
      )}

      {frame >= TITLE0 &&
        tLines.map((line, li) => {
          const before = tLines.slice(0, li).join("").length;
          const shown = clamp(tChars - before, 0, line.length);
          const lineW = textWidth(line, "mono700", tSize);
          const left = cx - lineW / 2;
          const isCursorLine = (tChars >= before && tChars < before + line.length) || (li === tLines.length - 1 && tChars >= totalTitle);
          return (
            <div
              key={li}
              style={{
                ...fontCss("mono700", tSize),
                position: "absolute",
                left,
                top: tTop + li * (tCap + tGap) - capTopOf("mono700", tSize),
                color: p.ink,
                opacity: 1 - exit,
                transform: `translateY(${-exit * 30 * u}px)`,
                display: "flex",
              }}
            >
              {[...line.slice(0, shown)].map((ch, k) => {
                const at = TITLE0 + (before + k) * 1.6;
                const pop = EASE.out(progress(frame, at, 5, (x) => x));
                return (
                  <span key={k} style={{ display: "inline-block", transform: `translateY(${(1 - pop) * -0.25 * tSize}px)`, opacity: clamp(pop * 2) }}>
                    {ch === " " ? " " : ch}
                  </span>
                );
              })}
              {isCursorLine && (
                <span
                  style={{
                    display: "inline-block",
                    width: tSize * 0.6,
                    height: tCap * 1.25,
                    marginTop: capTopOf("mono700", tSize) - tCap * 0.12,
                    alignSelf: "flex-start",
                    backgroundColor: accent,
                    opacity: frame < titleDone || blink ? 1 : 0,
                  }}
                />
              )}
            </div>
          );
        })}
      {frame >= titleDone + 2 && subtitle && (
        <div
          style={{
            ...fontCss("mono400", subSize, 0.04),
            position: "absolute",
            left: cx,
            top: tTop + tLines.length * tCap + (tLines.length - 1) * tGap + subSize * 1.2,
            transform: `translate(-50%, ${(1 - EASE.out(progress(frame, titleDone + 2, 10, (x) => x))) * 14 * u - exit * 30 * u}px)`,
            color: alpha(p.ink, 0.65),
            opacity: progress(frame, titleDone + 2, 8) * (1 - exit),
          }}
        >
          {subtitle}
        </div>
      )}

      <Sfx name="pop" at={1} volume={0.4} enabled={sound} />
      <Sfx name="type" at={T0} volume={0.45} enabled={sound} />
      {command.length > 34 && <Sfx name="type" at={T0 + 34} volume={0.45} enabled={sound} />}
      <Sfx name="click" at={ENTER - 1} volume={0.6} enabled={sound} />
      {lines.map((_, i) => (
        <Sfx key={i} name="tick" at={lineAt(i)} volume={0.35} enabled={sound} />
      ))}
      <Sfx name="ding" at={BAR1} volume={0.35} enabled={sound} />
      <Sfx name="swoosh" at={OUT} volume={0.35} enabled={sound} />
      <Sfx name="type" at={TITLE0} volume={0.5} enabled={sound} />
    </AbsoluteFill>
  );
}

export const terminalEntry = defineEntry<TerminalProps>({
  id: "intro-terminal",
  category: "intros",
  title: "Terminal",
  description:
    "Una terminal escribe un comando, imprime su salida con estados y una barra de progreso, y después el título grande se tipea en mono con cursor de bloque.",
  component: Terminal,
  defaultProps: {
    command: "npx clapy intro --estilo terminal",
    lines: ["paleta cargada: menta-tinta", "fuentes listas", "16 efectos en el catálogo", "armando el título"],
    title: "Hola, mundo",
    subtitle: "// episodio 01: arrancamos",
    sound: true,
  },
  propsDoc: {
    command: "Comando que se tipea en la terminal (un carácter por cuadro).",
    lines: "Líneas de salida; cada una aparece con [ok]. La última muestra un indicador girando hasta que termina la barra.",
    title: "Título grande que se escribe en mono al final.",
    subtitle: "Comentario chico debajo del título. Vacío para no mostrarlo.",
    sound: "Si suenan el tipeo, el enter, las líneas y el cierre.",
  },
  durationInFrames: 135,
  stillFrame: 62,
  palette: "menta-tinta",
  sounds: ["pop", "type", "click", "tick", "ding", "swoosh"],
  tags: ["intro", "terminal", "código", "programación", "mono", "dev"],
  tips: [
    "Para contenido de programación o tecnología. Mantené el comando en menos de 40 caracteres para que la letra no se achique.",
    "Si alargás el comando o sumás líneas, sumá cuadros a la duración: el título aparece después de la barra.",
  ],
});
