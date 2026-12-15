import { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, pairAt, pop, progress, useClapy } from "../../system";
import { blockRoom, computeWordLayout, fontSpec, fontStyle, lineMetrics, useFontsReady, type TextFont, type WordLayout } from "./_shared";

export type CaptionWord = {
  text: string;
  /** Second the word starts being said. */
  start: number;
  /** Second it ends. */
  end: number;
};

export type CaptionStyle = "clasico" | "caja" | "karaoke" | "impacto";

export type CaptionsProps = {
  words: CaptionWord[];
  style: CaptionStyle;
  /** Max words per caption (0 = automatic for the style). */
  maxWords: number;
};

type StyleSpec = { font: TextFont; line: number; maxSize: number; padEm: number; auto: number };

const SPECS: Record<CaptionStyle, StyleSpec> = {
  clasico: { font: fontSpec("ui", false, { weight: 600, tracking: -0.01 }), line: 1.32, maxSize: 50, padEm: 0, auto: 7 },
  caja: { font: fontSpec("ui", true, { weight: 800, tracking: -0.01 }), line: 1.3, maxSize: 64, padEm: 0.34, auto: 3 },
  karaoke: { font: fontSpec("display", true, { weight: 700, tracking: -0.01 }), line: 1.32, maxSize: 58, padEm: 0, auto: 5 },
  impacto: { font: fontSpec("condensed", true, { tracking: 0.01 }), line: 1.22, maxSize: 132, padEm: 0.36, auto: 2 },
};

type Page = { ids: number[]; start: number; end: number; hide: number };

/** Groups words into captions: by count, at sentence ends, after commas and at long pauses. */
function buildPages(words: CaptionWord[], maxWords: number, fps: number): Page[] {
  const groups: number[][] = [];
  let cur: number[] = [];
  words.forEach((w, i) => {
    cur.push(i);
    const next = words[i + 1];
    const stop = /[.!?…:]$/.test(w.text);
    const comma = /[,;]$/.test(w.text) && cur.length >= 2;
    const pause = next ? next.start - w.end > 0.45 : true;
    if (cur.length >= maxWords || stop || comma || pause) {
      groups.push(cur);
      cur = [];
    }
  });
  if (cur.length) groups.push(cur);
  return groups.map((ids, k) => {
    const start = words[ids[0]].start * fps;
    const end = words[ids[ids.length - 1]].end * fps;
    const next = groups[k + 1] ? words[groups[k + 1][0]].start * fps : Infinity;
    return { ids, start, end, hide: Math.min(next, end + 0.6 * fps) };
  });
}

/** Subtitles for talking videos in four styles, driven by word timings. */
export function Captions({ words, style, maxWords }: CaptionsProps) {
  const frame = useCurrentFrame();
  const { fps, width, height, box, u, ut, safe, palette, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const spec = SPECS[style] ?? SPECS.caja;
  const list = (words ?? []).filter((w) => w && String(w.text).trim());
  const pages = useMemo(
    () => buildPages(list, maxWords > 0 ? maxWords : spec.auto, fps),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(list), maxWords, spec.auto, fps],
  );
  const maxWidth = box.width * (isPortrait ? 0.96 : isSquare ? 0.86 : style === "impacto" ? 0.8 : 0.7);

  // One size for every caption (the one that fits the longest), so the size never jumps.
  const layouts = useMemo(() => {
    const base = {
      font: spec.font,
      maxWidth,
      lineHeight: spec.line,
      maxLines: 2,
      maxHeight: spec.line * 2 * spec.maxSize * ut + 1,
    };
    const input = (p: Page) => ({
      ...base,
      words: p.ids.map((i) => String(list[i].text)),
      extraEm: p.ids.map(() => spec.padEm),
    });
    const sizes = pages.map((p) => computeWordLayout({ ...input(p), maxSize: spec.maxSize * ut }, ready).size);
    const size = Math.min(spec.maxSize * ut, ...sizes);
    return pages.map((p) => computeWordLayout({ ...input(p), maxSize: size, minSize: size, balance: true }, ready));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages, style, maxWidth, ut, ready]);

  const k = pages.findIndex((p) => frame >= p.start - 3 && frame < p.hide);
  if (k < 0) return <AbsoluteFill />;
  const page = pages[k];
  const layout = layouts[k];
  const t = frame;
  const centerX = box.x + box.width / 2;
  const bottomY = height - safe.bottom - (isPortrait ? 0.025 * height : 26 * u);
  const impactY = box.y + box.height * (isPortrait ? 0.66 : 0.72);
  const appear = progress(frame, page.start - 3, 5, EASE.out);
  const vanish = progress(frame, page.hide - 4, 4, EASE.in);
  const common = { page, layout, words: list, frame: t, fps, spec, palette, appear, vanish, k };

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: centerX - width,
          width: width * 2,
          ...(style === "impacto" ? { top: impactY, transform: "translateY(-50%)" } : { bottom: height - bottomY }),
          display: "flex",
          justifyContent: "center",
        }}
      >
        {style === "clasico" && <Clasico {...common} />}
        {style === "caja" && <Caja {...common} />}
        {style === "karaoke" && <Karaoke {...common} />}
        {style === "impacto" && <Impacto {...common} />}
      </div>
    </AbsoluteFill>
  );
}

type StyleProps = {
  page: Page;
  layout: WordLayout;
  words: CaptionWord[];
  frame: number;
  fps: number;
  spec: StyleSpec;
  palette: ReturnType<typeof useClapy>["palette"];
  appear: number;
  vanish: number;
  k: number;
};

const said = (w: CaptionWord, frame: number, fps: number) => frame >= w.start * fps;

function Clasico({ page, layout, words, spec, palette, appear, vanish }: StyleProps) {
  const { size } = layout;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 0.1 * size,
        opacity: appear * (1 - vanish),
        transform: `translateY(${(1 - appear) * 0.25 * size}px)`,
      }}
    >
      {layout.lines.map((line, li) => (
        <div
          key={li}
          style={{
            ...fontStyle(spec.font, size),
            lineHeight: `${spec.line * size}px`,
            padding: `0 ${0.42 * size}px`,
            borderRadius: 0.2 * size,
            backgroundColor: alpha(palette.paper, 0.82),
            color: palette.ink,
          }}
        >
          {line.items.map((i) => words[page.ids[i]].text).join(" ")}
        </div>
      ))}
    </div>
  );
}

function Caja({ page, layout, words, frame, fps, spec, palette, appear, vanish, k }: StyleProps) {
  const { size, space } = layout;
  const pill = pairAt(palette, 2 * k + 1);
  const boxPop = pop(frame, fps, page.start - 3, { damping: 12, stiffness: 220 });
  const pad = (spec.padEm / 2) * size;
  const m = lineMetrics(spec.font.family, spec.line);
  // The word being said (or the last one said, until the next starts).
  let active = -1;
  page.ids.forEach((id, i) => {
    if (said(words[id], frame, fps)) active = i;
  });
  return (
    <div
      style={{
        backgroundColor: palette.ink,
        borderRadius: 0.36 * size,
        padding: `${0.2 * size}px ${0.32 * size}px`,
        opacity: Math.min(1, appear * 2) * (1 - vanish),
        transform: `scale(${(0.8 + 0.2 * boxPop) * (1 - 0.06 * vanish)})`,
      }}
    >
      {layout.lines.map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", gap: space - 0.12 * size, height: spec.line * size }}>
          {line.items.map((i) => {
            const w = words[page.ids[i]];
            const on = said(w, frame, fps);
            const p = pop(frame, fps, w.start * fps, { damping: 11, stiffness: 260, mass: 0.5 });
            const isActive = i === active;
            const pillIn = isActive ? progress(frame, w.start * fps, 4, EASE.out) : 0;
            const room = blockRoom(String(w.text), spec.font.uppercase, 0.16);
            return (
              <div key={i} style={{ position: "relative", width: layout.widths[i], height: spec.line * size }}>
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: (m.capTop - room) * size,
                    height: (m.baseline - m.capTop + room + 0.16) * size,
                    borderRadius: 0.16 * size,
                    backgroundColor: pill.bg,
                    opacity: pillIn,
                    transform: `scale(${0.7 + 0.3 * pillIn})`,
                  }}
                />
                <div
                  style={{
                    ...fontStyle(spec.font, size),
                    position: "absolute",
                    left: pad,
                    lineHeight: `${spec.line * size}px`,
                    color: isActive ? pill.fg : palette.paper,
                    opacity: on ? 1 : 0.38,
                    transform: `scale(${on ? 1 + 0.12 * (1 - p) : 1})`,
                  }}
                >
                  {w.text}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Karaoke({ page, layout, words, frame, fps, spec, palette, appear, vanish }: StyleProps) {
  const { size, space } = layout;
  const lit = accentAt(palette, 0);
  return (
    <div
      style={{
        backgroundColor: alpha(palette.paper, 0.84),
        borderRadius: 0.42 * size,
        padding: `${0.22 * size}px ${0.55 * size}px`,
        opacity: appear * (1 - vanish),
        transform: `translateY(${(1 - appear) * 0.3 * size}px)`,
      }}
    >
      {layout.lines.map((line, li) => (
        <div key={li} style={{ display: "flex", justifyContent: "center", gap: space, height: spec.line * size }}>
          {line.items.map((i) => {
            const w = words[page.ids[i]];
            const p = Math.max(0, Math.min(1, (frame / fps - w.start) / Math.max(0.05, w.end - w.start)));
            const style = { ...fontStyle(spec.font, size), lineHeight: `${spec.line * size}px` };
            return (
              <div key={i} style={{ position: "relative", width: layout.widths[i], height: spec.line * size }}>
                <div style={{ ...style, position: "absolute", left: 0, color: alpha(palette.ink, 0.4) }}>{w.text}</div>
                <div
                  style={{
                    ...style,
                    position: "absolute",
                    left: 0,
                    color: lit,
                    clipPath: `inset(-20% ${(1 - p) * 100}% -20% 0)`,
                  }}
                >
                  {w.text}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function Impacto({ page, layout, words, frame, fps, spec, palette, vanish }: StyleProps) {
  const { size, space } = layout;
  const m = lineMetrics(spec.font.family, spec.line);
  const pad = (spec.padEm / 2) * size;
  let active = -1;
  page.ids.forEach((id, i) => {
    if (said(words[id], frame, fps)) active = i;
  });
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - vanish, transform: `scale(${1 - 0.08 * vanish})` }}>
      {layout.lines.map((line, li) => {
        // Keep the words already said centered: the line slides as new words come in.
        const enter = line.items.map((i) => progress(frame, words[page.ids[i]].start * fps, 6, EASE.out));
        const visible = line.items.reduce((s, i, n) => s + (layout.widths[i] + (n > 0 ? space : 0)) * enter[n], 0);
        const shift = (line.width - visible) / 2;
        return (
          <div key={li} style={{ display: "flex", gap: space, height: spec.line * size, transform: `translateX(${shift}px)` }}>
            {line.items.map((i, n) => {
              const w = words[page.ids[i]];
              const e = enter[n];
              const isActive = i === active;
              const block = isActive ? accentAt(palette, page.ids[i]) : palette.paper;
              const tilt = isActive ? (page.ids[i] % 2 === 0 ? -3 : 2.5) : 0;
              const room = blockRoom(String(w.text), spec.font.uppercase, 0.12);
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    width: layout.widths[i],
                    height: spec.line * size,
                    opacity: Math.min(1, e * 3),
                    transform: `scale(${1.55 - 0.55 * e}) rotate(${tilt * e}deg)`,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: (m.capTop - room) * size,
                      height: (m.baseline - m.capTop + room + 0.12) * size,
                      backgroundColor: block,
                    }}
                  />
                  <div
                    style={{
                      ...fontStyle(spec.font, size),
                      position: "absolute",
                      left: pad,
                      lineHeight: `${spec.line * size}px`,
                      color: onColor(palette, block),
                    }}
                  >
                    {w.text}
                  </div>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function CaptionsDemo(props: CaptionsProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <Captions {...props} />
    </AbsoluteFill>
  );
}

const DEMO_WORDS: CaptionWord[] = [
  { text: "Esto", start: 0.3, end: 0.52 },
  { text: "es", start: 0.52, end: 0.66 },
  { text: "Clapy:", start: 0.66, end: 1.2 },
  { text: "efectos", start: 1.45, end: 1.86 },
  { text: "premium", start: 1.86, end: 2.38 },
  { text: "para", start: 2.38, end: 2.56 },
  { text: "tus", start: 2.56, end: 2.72 },
  { text: "videos,", start: 2.72, end: 3.2 },
  { text: "en", start: 3.36, end: 3.48 },
  { text: "cualquier", start: 3.48, end: 3.9 },
  { text: "formato.", start: 3.9, end: 4.5 },
  { text: "Probá", start: 4.85, end: 5.18 },
  { text: "los", start: 5.18, end: 5.32 },
  { text: "cuatro", start: 5.32, end: 5.66 },
  { text: "estilos.", start: 5.66, end: 6.3 },
];

export const captionsEntry = defineEntry<CaptionsProps>({
  id: "txt-captions",
  category: "text",
  title: "Subtítulos",
  description:
    "Subtítulos para videos hablados en cuatro estilos (clásico, caja, karaoke e impacto), sincronizados palabra por palabra. Van abajo dentro del área segura y, en vertical, por encima de los botones de la app.",
  component: CaptionsDemo,
  defaultProps: { words: DEMO_WORDS, style: "caja", maxWords: 0 },
  propsDoc: {
    words:
      "Lista de palabras con su tiempo en segundos: { text, start, end }. Sale de cualquier transcripción (Whisper, por ejemplo); si tenés milisegundos, dividí por 1000.",
    style:
      "clasico (frase completa sobre una franja), caja (bloque sólido: la palabra que se dice se enciende y se marca con una píldora), karaoke (la palabra dicha se pinta) o impacto (1 o 2 palabras grandes con bloque de acento).",
    maxWords: "Máximo de palabras por subtítulo. 0 usa el del estilo: 7 en clásico, 3 en caja, 5 en karaoke y 2 en impacto.",
  },
  durationInFrames: 210,
  stillFrame: 64,
  palette: "rosa-negro",
  tags: ["subtítulos", "captions", "karaoke", "talking head", "accesibilidad"],
  tips: [
    "En videos verticales usá caja o impacto: se leen en el celular sin subir el volumen.",
    "Cortá los subtítulos en las pausas naturales: el componente ya corta en puntos, comas y silencios largos.",
    "No los combines con un lower third en el mismo momento: los dos compiten por la parte de abajo.",
  ],
});
