import { useId, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, lineMetrics, textWidth100, tokenize, useFontsReady } from "../text/_shared";
import { accentRise, balanceLines, beatLen, clamp, hump, readableAccent } from "./_shared";

export type PosterGridProps = {
  number: string;
  title: string;
  labels: string[];
  bpm: number;
  sound: boolean;
};

const NUM = fontSpec("condensed", true, { tracking: 0 });
const TITLE = fontSpec("display", true, { tracking: -0.02 });
const LABEL = fontSpec("mono", true, { tracking: 0.02 });
const TITLE_LH = 1.02;
/** Gap between a label's hairline and the top of its capitals, in em. */
const LABEL_GAP = 0.6;

/** A rectangle in grid units: column, row, columns wide, rows tall. */
type GR = [number, number, number, number];
type Spec = {
  num: GR;
  /** Corner of its cell the number sticks to. */
  numAt: "bl" | "br" | "tr";
  title: GR;
  /** Title against the top or the bottom of its cell. */
  titleAt: "t" | "b";
  /** Labels stack inside this cell, one per row. */
  labels: GR;
  rule: { c: number; r: number; len: number; vertical?: boolean };
  /** Circle center in grid units and diameter as a share of the short side of the box. */
  circle: { c: number; r: number; k: number };
};
type Grid = { cols: number; rows: number; a: Spec; b: Spec };

/** Two layouts per orientation on a modular grid; the poster builds in A and rearranges into B. */
const GRIDS: Record<"landscape" | "portrait" | "square", Grid> = {
  landscape: {
    cols: 12,
    rows: 8,
    a: {
      num: [0, 0, 6.2, 8],
      numAt: "bl",
      title: [7.4, 4, 4.6, 4],
      titleAt: "b",
      labels: [7.4, 0, 4.6, 2.7],
      rule: { c: 7.4, r: 3.35, len: 4.6 },
      circle: { c: 5.7, r: 2.1, k: 0.34 },
    },
    b: {
      num: [5.8, 0, 6.2, 8],
      numAt: "br",
      title: [0, 0, 4.8, 4.3],
      titleAt: "t",
      labels: [0, 5.3, 4.8, 2.7],
      rule: { c: 5.25, r: 0, len: 8, vertical: true },
      circle: { c: 5.95, r: 6.05, k: 0.3 },
    },
  },
  portrait: {
    cols: 6,
    rows: 12,
    a: {
      num: [0, 0, 6, 6.3],
      numAt: "bl",
      title: [0, 7.35, 6, 2.9],
      titleAt: "t",
      labels: [0, 10.45, 6, 1.55],
      rule: { c: 0, r: 6.85, len: 6 },
      circle: { c: 4.75, r: 4.7, k: 0.4 },
    },
    b: {
      num: [0.5, 5.55, 5.5, 6.45],
      numAt: "br",
      title: [0, 0, 6, 2.9],
      titleAt: "t",
      labels: [0, 3.3, 6, 1.55],
      rule: { c: 0, r: 5.55, len: 6.45, vertical: true },
      circle: { c: 1.05, r: 10.75, k: 0.38 },
    },
  },
  square: {
    cols: 8,
    rows: 8,
    a: {
      num: [0, 3.2, 5.4, 4.8],
      numAt: "bl",
      title: [0, 0, 8, 2.3],
      titleAt: "t",
      labels: [5.6, 5.5, 2.4, 2.5],
      rule: { c: 0, r: 2.75, len: 8 },
      circle: { c: 5.25, r: 4.35, k: 0.3 },
    },
    b: {
      num: [2.8, 0, 5.2, 4.9],
      numAt: "tr",
      title: [0, 5.75, 8, 2.25],
      titleAt: "t",
      labels: [0, 0, 2.6, 2.5],
      rule: { c: 0, r: 5.3, len: 8 },
      circle: { c: 2.85, r: 4, k: 0.3 },
    },
  },
};

type Geo = {
  num: { x: number; y: number; s: number };
  title: { x: number; y: number; s: number };
  labels: Array<{ x: number; y: number; w: number }>;
  rule: { cx: number; cy: number; len: number; ang: number };
  circle: { cx: number; cy: number; r: number };
};

/**
 * A Swiss poster: construction grid, a huge number, a title, rules and small labels fly into
 * their cells on the beat; then everything travels to a second layout and leaves.
 */
export function PosterGrid({ number, title, labels, bpm, sound }: PosterGridProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, fps, palette, orientation, durationInFrames } = useClapy();
  const ready = useFontsReady();
  const grid = GRIDS[orientation];
  const num =
    String(number ?? "")
      .trim()
      .toUpperCase() || "0";
  const upper = tokenize(title).words.map((w) => w.toUpperCase());
  const labs = (labels ?? [])
    .map((l) => String(l).trim())
    .filter(Boolean)
    .slice(0, 4);
  const labelText = labs.map((l, i) => `${String(i + 1).padStart(2, "0")}  ${l}`);
  const mN = lineMetrics(NUM.family, 1);
  const mT = lineMetrics(TITLE.family, TITLE_LH);
  const mL = lineMetrics(LABEL.family, 1);

  const plan = useMemo(() => {
    const colW = box.width / grid.cols;
    const rowH = box.height / grid.rows;
    const cell = ([c, r, w, h]: GR) => ({
      x: box.x + c * colW,
      y: box.y + r * rowH,
      w: w * colW,
      h: h * rowH,
    });
    const numW = textWidth100(num, NUM, ready) / 100;
    const numSize = (s: Spec) => {
      const r = cell(s.num);
      return Math.min(r.h / mN.cap, r.w / Math.max(0.1, numW));
    };
    const capNum = Math.min(numSize(grid.a), numSize(grid.b));

    // Title: same line breaks in both layouts, the ones that give the biggest type in the worse one.
    const w100 = (a: number, b: number) => textWidth100(upper.slice(a, b).join(" "), TITLE, ready);
    const titleSize = (lines: string[], s: Spec) => {
      const r = cell(s.title);
      const widest = Math.max(1, ...lines.map((l) => textWidth100(l, TITLE, ready))) / 100;
      const tall = accentRise(lines[0] ?? "") + (lines.length - 1) * TITLE_LH + mT.cap;
      return Math.min(r.w / widest, r.h / tall, 0.5 * capNum, 220 * ut);
    };
    let lines: string[] = [upper.join(" ")];
    let best = -1;
    for (let n = 1; n <= Math.min(4, upper.length); n++) {
      const parts = balanceLines(upper.length, n, w100).map((p) => upper.slice(p[0], p[p.length - 1] + 1).join(" "));
      const score = Math.min(titleSize(parts, grid.a), titleSize(parts, grid.b));
      if (score > best * (n === 1 ? 1 : 1.04)) {
        best = score;
        lines = parts;
      }
    }

    // Labels share one size: the biggest that fits every slot in both layouts.
    const lw = Math.max(1, ...labelText.map((t) => textWidth100(t, LABEL, ready))) / 100;
    let ls = 26 * ut;
    for (const s of [grid.a, grid.b]) {
      const r = cell(s.labels);
      const slotH = r.h / Math.max(1, labs.length);
      ls = Math.min(ls, (r.w * 0.98) / lw, slotH / (LABEL_GAP + mL.cap + 0.45));
    }

    // The circle stays inside the box, whatever the aspect ratio does to its grid position.
    const circleIn = (c: Spec["circle"]) => {
      const r = (c.k * Math.min(box.width, box.height)) / 2;
      return {
        cx: clamp(box.x + c.c * colW, box.x + r, box.x + box.width - r),
        cy: clamp(box.y + c.r * rowH, box.y + r, box.y + box.height - r),
        r,
      };
    };
    const geo = (s: Spec): Geo => {
      const nr = cell(s.num);
      const ns = numSize(s);
      const nw = numW * ns;
      const nh = mN.cap * ns;
      const tr = cell(s.title);
      const ts = titleSize(lines, s);
      const th = (accentRise(lines[0] ?? "") + (lines.length - 1) * TITLE_LH + mT.cap) * ts;
      const lr = cell(s.labels);
      const slot = lr.h / Math.max(1, labs.length);
      const rs = s.rule;
      const rx = box.x + rs.c * colW;
      const ry = box.y + rs.r * rowH;
      const rl = rs.len * (rs.vertical ? rowH : colW);
      return {
        num: {
          x: s.numAt === "bl" ? nr.x : nr.x + nr.w - nw,
          y: s.numAt === "tr" ? nr.y : nr.y + nr.h - nh,
          s: ns,
        },
        title: {
          x: tr.x,
          y: s.titleAt === "t" ? tr.y : tr.y + tr.h - th,
          s: ts,
        },
        labels: labs.map((_, i) => ({ x: lr.x, y: lr.y + i * slot, w: lr.w })),
        rule: rs.vertical ? { cx: rx, cy: ry + rl / 2, len: rl, ang: 90 } : { cx: rx + rl / 2, cy: ry, len: rl, ang: 0 },
        circle: circleIn(s.circle),
      };
    };
    return { lines, ls, A: geo(grid.a), B: geo(grid.b), colW, rowH };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [num, JSON.stringify(upper), JSON.stringify(labelText), ready, box.x, box.y, box.width, box.height, orientation, ut]);

  const { lines, ls, A, B, colW, rowH } = plan;
  const rise = accentRise(lines[0] ?? "");

  // Timeline on the beat. With a slow tempo and a short clip the whole build compresses to fit.
  const beat0 = beatLen(bpm, fps);
  const beat = beat0 * Math.min(1, (durationInFrames - 60) / (6.2 * beat0));
  const T = (k: number) => Math.round(4 + k * beat);
  const landNum = T(0.5);
  const landRule = T(1);
  const landTitle = lines.map((_, i) => T(1.5 + 0.25 * i));
  const landLabel = labs.map((_, i) => T(2.5 + 0.25 * i));
  const landCircle = T(3.5);
  const RE = T(5);
  const MOVE = Math.round(clamp(beat * 1.1, 10, 26));
  const OUT = durationInFrames - 24;

  const arrive = (land: number) => progress(frame, land - 5, 14, EASE.out);
  const travel = (delay: number) => progress(frame, RE + delay, MOVE, EASE.inOut);
  const leave = (delay: number) => progress(frame, OUT + delay, 12, EASE.in);

  // Colors: ink type and rules, an accent circle; inside the circle everything inverts.
  const multi = palette.kind === "multi";
  const ink = palette.ink;
  const circleColor = accentAt(palette, 0);
  const ruleColor = multi ? readableAccent(palette, 1) : ink;
  const indexColor = multi ? readableAccent(palette, 2, palette.paper, 4.5) : alpha(ink, 0.55);
  const inv = onColor(palette, circleColor);
  const knock = onColor(palette, ink);
  const clipId = `kin-pg-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const T_RULE = Math.max(3, 11 * u);
  const HAIR = Math.max(1, 2 * u);

  // Number.
  const tN = travel(0);
  const nS = mix(A.num.s, B.num.s, tN);
  const nX = mix(A.num.x, B.num.x, tN);
  const nY = mix(A.num.y, B.num.y, tN) + (1 - arrive(landNum)) * height * 1.05 + leave(8) * height * 1.05;
  // Title block.
  const tT = travel(4);
  const tS = mix(A.title.s, B.title.s, tT);
  const tX = mix(A.title.x, B.title.x, tT);
  const tY = mix(A.title.y, B.title.y, tT);
  // Rule.
  const tR = travel(3);
  const rule = {
    cx: mix(A.rule.cx, B.rule.cx, tR),
    cy: mix(A.rule.cy, B.rule.cy, tR),
    len: mix(A.rule.len, B.rule.len, tR),
    ang: mix(A.rule.ang, B.rule.ang, tR),
  };
  const ruleFrom = leave(5);
  const ruleTo = progress(frame, landRule - 4, 12, EASE.out);
  // Circle.
  const tC = travel(2);
  const cX = mix(A.circle.cx, B.circle.cx, tC);
  const cY = mix(A.circle.cy, B.circle.cy, tC);
  const cR = mix(A.circle.r, B.circle.r, tC) * progress(frame, landCircle - 3, 12, EASE.back) * (1 - leave(6));

  const ink2 = (color: string, rc: string, ic: string, withNumber = true) => (
    <>
      {ruleTo > ruleFrom && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: rule.len,
            height: T_RULE,
            transformOrigin: "0 0",
            transform: `translate(${rule.cx}px, ${rule.cy}px) rotate(${rule.ang}deg) translate(${-rule.len / 2}px, ${-T_RULE / 2}px)`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              height: T_RULE,
              left: ruleFrom * rule.len,
              width: (ruleTo - ruleFrom) * rule.len,
              background: rc,
            }}
          />
        </div>
      )}
      {withNumber && (
        <div
          style={{
            ...fontStyle(NUM, nS),
            position: "absolute",
            left: 0,
            top: 0,
            lineHeight: `${nS}px`,
            color,
            transform: `translate(${nX}px, ${nY - mN.capTop * nS}px)`,
          }}
        >
          {num}
        </div>
      )}
      {lines.map((line, i) => {
        const dx = (1 - arrive(landTitle[i])) * width - leave(2 + i) * width;
        const capTop = tY + rise * tS + i * TITLE_LH * tS;
        return (
          <div
            key={i}
            style={{
              ...fontStyle(TITLE, tS),
              position: "absolute",
              left: 0,
              top: 0,
              lineHeight: `${TITLE_LH * tS}px`,
              color,
              transform: `translate(${tX + dx}px, ${capTop - mT.capTop * tS}px)`,
            }}
          >
            {line}
          </div>
        );
      })}
      {labs.map((lab, i) => {
        const t = travel(6 + i);
        const a = A.labels[i];
        const b = B.labels[i];
        const x = mix(a.x, b.x, t) + (1 - arrive(landLabel[i])) * width * 0.6 + leave(i) * width;
        const y = mix(a.y, b.y, t);
        const w = mix(a.w, b.w, t);
        const hair = progress(frame, landLabel[i] - 6, 12, EASE.out);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              transform: `translate(${x}px, ${y}px)`,
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: w * hair,
                height: HAIR,
                background: alpha(color, 0.7),
              }}
            />
            <div
              style={{
                ...fontStyle(LABEL, ls),
                position: "absolute",
                left: 0,
                top: LABEL_GAP * ls - mL.capTop * ls,
                lineHeight: `${ls}px`,
                color,
              }}
            >
              <span style={{ color: ic }}>{String(i + 1).padStart(2, "0")}</span>
              {`  ${lab}`}
            </div>
          </div>
        );
      })}
    </>
  );

  // Construction grid: hairlines that draw in, glow while the layout changes and fade at the end.
  const gridAlpha = 0.13 * (1 + 1.3 * hump(frame, RE - 2, MOVE + 10)) * (1 - progress(frame, durationInFrames - 14, 12, EASE.in));
  const gridColor = alpha(ink, Math.min(0.4, gridAlpha));
  const line = Math.max(1, 1.5 * u);

  return (
    <AbsoluteFill>
      {Array.from({ length: grid.cols + 1 }, (_, i) => (
        <div
          key={`c${i}`}
          style={{
            position: "absolute",
            left: box.x + i * colW - line / 2,
            top: box.y,
            width: line,
            height: box.height,
            background: gridColor,
            transformOrigin: "50% 0",
            transform: `scaleY(${progress(frame, i * 0.9, 16, EASE.out)})`,
          }}
        />
      ))}
      {Array.from({ length: grid.rows + 1 }, (_, i) => (
        <div
          key={`r${i}`}
          style={{
            position: "absolute",
            left: box.x,
            top: box.y + i * rowH - line / 2,
            width: box.width,
            height: line,
            background: gridColor,
            transformOrigin: "0 50%",
            transform: `scaleX(${progress(frame, 2 + i * 0.9, 16, EASE.out)})`,
          }}
        />
      ))}
      {cR > 0.5 && (
        <div
          style={{
            position: "absolute",
            left: cX - cR,
            top: cY - cR,
            width: 2 * cR,
            height: 2 * cR,
            borderRadius: "50%",
            background: circleColor,
          }}
        />
      )}
      {ink2(ink, ruleColor, indexColor)}
      {/* Where the title, labels or rule cross the number they knock out to the paper color. */}
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <text x={nX} y={nY + mN.cap * nS} fontFamily={NUM.family} fontWeight={NUM.weight} fontSize={nS}>
              {num}
            </text>
          </clipPath>
        </defs>
      </svg>
      <AbsoluteFill style={{ clipPath: `url(#${clipId})` }}>{ink2(knock, knock, knock, false)}</AbsoluteFill>
      {cR > 0.5 && <AbsoluteFill style={{ clipPath: `circle(${cR}px at ${cX}px ${cY}px)` }}>{ink2(inv, inv, inv)}</AbsoluteFill>}
      <Sfx name="tick" at={1} volume={0.3} enabled={sound} />
      <Sfx name="hit" at={landNum} volume={0.5} enabled={sound} />
      <Sfx name="swoosh" at={landRule - 3} volume={0.25} enabled={sound} />
      {landTitle.map((f, i) => (
        <Sfx key={`t${i}`} name="click" at={f} volume={0.35} enabled={sound} />
      ))}
      {landLabel.map((f, i) => (
        <Sfx key={`l${i}`} name="tick" at={f} volume={0.3} enabled={sound} />
      ))}
      <Sfx name="pop" at={landCircle} volume={0.45} enabled={sound} />
      <Sfx name="swoosh" at={RE} volume={0.45} enabled={sound} />
      <Sfx name="click" at={RE + MOVE} volume={0.4} enabled={sound} />
      <Sfx name="whoosh" at={OUT} volume={0.4} enabled={sound} />
    </AbsoluteFill>
  );
}

export const posterGridEntry = defineEntry<PosterGridProps>({
  id: "kin-poster-grid",
  category: "kinetic",
  title: "Afiche suizo",
  description:
    "Un afiche de estilo suizo que se arma solo: se dibuja la grilla, y al ritmo caen en sus celdas un número enorme, el título, una regla gruesa, etiquetas chicas y un círculo de color. Después todo viaja a una segunda composición y sale.",
  component: PosterGrid,
  defaultProps: {
    number: "26",
    title: "Ciclo de afiches",
    labels: ["Estudio Sol", "Sala 3", "Viernes 21 h"],
    bpm: 120,
    sound: true,
  },
  propsDoc: {
    number: "El número grande (una fecha, una edición, un precio). De 1 a 4 cifras queda enorme; también acepta letras.",
    title: "El título, en mayúsculas. Se parte en renglones solo y se achica para entrar en su celda.",
    labels: "Etiquetas chicas numeradas (hasta 4): lugar, hora, autor. Cortas se leen mejor.",
    bpm: "Pulsos por minuto: cada pieza cae en un pulso y el cambio de composición también.",
    sound: "Si suenan un golpe con el número, clics y tics con cada pieza, un pop con el círculo y un swoosh al reacomodarse.",
  },
  durationInFrames: 165,
  stillFrame: 70,
  palette: "rojo-negro",
  sounds: ["tick", "hit", "swoosh", "click", "pop", "whoosh"],
  tags: ["afiche", "suizo", "grilla", "número", "editorial", "layout"],
  tips: [
    "Ideal para anunciar una fecha o una edición: el número manda y el resto acompaña.",
    "Con un bpm más lento dale más duración: el armado ocupa unos 6 pulsos y medio antes de salir.",
    "En paletas multicolor el círculo, la regla y los índices toman acentos distintos.",
  ],
});
