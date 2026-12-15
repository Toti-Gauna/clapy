import { translatePath } from "@remotion/paths";
import { makeCircle, makeRect, makeTriangle } from "@remotion/shapes";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { capTopOf, clamp, fitSize, fontCss, letters, textWidth } from "./_shared";

export type LogoOrbitProps = {
  name: string;
  tagline: string;
  sound: boolean;
};

const MEET = 38;

/** Centered SVG paths (size m) for the three pieces of the mark: circle, square and triangle. */
function markPaths(m: number) {
  const circle = makeCircle({ radius: m / 2 });
  const square = makeRect({ width: m * 0.88, height: m * 0.88, cornerRadius: m * 0.06 });
  const tri = makeTriangle({ length: m * 1.06, direction: "up", cornerRadius: m * 0.05 });
  const center = (s: { path: string; width: number; height: number }, dy = 0) => translatePath(s.path, -s.width / 2, -s.height / 2 + dy);
  return [center(circle), center(square), center(tri, m * 0.06)];
}

/** Three dots orbit, spiral in, collide and become a geometric mark (circle, square, triangle); then the name. */
export function LogoOrbit({ name, tagline, sound }: LogoOrbitProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isLandscape, durationInFrames: D } = useClapy();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const duo = p.kind === "duo";
  const colors = [0, 1, 2].map((k) => (duo ? p.ink : accentAt(p, k)));
  const EXIT = D - 15;
  const exit = (k: number) => EASE.in(progress(frame, EXIT + k * 2, 10, (x) => x));

  // Lockup layout: mark + name side by side in landscape, stacked otherwise.
  let m = isLandscape ? Math.min(box.height * 0.17, 150 * u) : Math.min(box.width * 0.19, 170 * u);
  const g = () => m * 0.24;
  let nameSize = isLandscape ? m * 0.98 : Math.min(m * 1.05, fitSize(name, "display800", box.width * 0.86, Infinity));
  let nameW = textWidth(name, "display800", nameSize);
  const markW = () => 3 * m + 2 * g();
  if (isLandscape) {
    const total = markW() + m * 0.5 + nameW;
    if (total > box.width * 0.9) {
      const k = (box.width * 0.9) / total;
      m *= k;
      nameSize *= k;
      nameW *= k;
    }
  }
  const tagSize = Math.max(24 * ut, Math.min(nameSize * 0.26, 36 * ut));
  const tagText = tagline.toUpperCase();
  const capH = 0.75 * nameSize;
  let markCx: number;
  let markCy: number;
  let nameLeft: number;
  let nameCap: number;
  let tagLeft: number;
  let tagCap: number;
  if (isLandscape) {
    const total = markW() + m * 0.5 + nameW;
    const left = cx - total / 2;
    markCx = left + markW() / 2;
    markCy = cy;
    nameLeft = left + markW() + m * 0.5;
    const blockH = capH + (tagText ? tagSize * 1.9 : 0);
    nameCap = cy - blockH / 2;
    tagLeft = nameLeft;
    tagCap = nameCap + capH + tagSize * 1.1;
  } else {
    const blockH = m + m * 0.55 + capH + (tagText ? tagSize * 1.9 : 0);
    const top = cy - blockH / 2;
    markCx = cx;
    markCy = top + m / 2;
    nameLeft = cx - nameW / 2;
    nameCap = top + m + m * 0.55;
    tagLeft = cx - (textWidth(tagText, "mono400", tagSize, 0.26) - 0.26 * tagSize) / 2;
    tagCap = nameCap + capH + tagSize * 1.1;
  }
  const slots = [0, 1, 2].map((k) => ({ x: markCx + (k - 1) * (m + g()), y: markCy }));
  const paths = markPaths(m);

  // Orbits.
  const rx = (isLandscape ? Math.min(box.width * 0.3, 520 * u) : box.width * 0.42) * 1;
  const ry = rx * 0.36;
  const rots = [-18, 42, 102].map((d) => (d * Math.PI) / 180);
  const phases = [0, 2.1, 4.2];
  const shrinkAt = (t: number) => 1 - EASE.in(progress(t, 10, MEET - 10, (x) => x));
  const posAt = (k: number, t: number) => {
    const th = phases[k] + 0.17 * t + 0.0042 * t * t;
    const s = shrinkAt(t);
    const ex = Math.cos(th) * rx * s;
    const ey = Math.sin(th) * ry * s;
    const c = Math.cos(rots[k]);
    const sn = Math.sin(rots[k]);
    return { x: markCx + ex * c - ey * sn, y: markCy + ex * sn + ey * c, depth: Math.sin(th) };
  };
  const dotR = 15 * u;
  const appear = EASE.back(progress(frame, 0, 8, (x) => x));
  const orbitLines = (1 - progress(frame, MEET - 10, 10)) * progress(frame, 0, 8);
  const shock = progress(frame, MEET, 18, EASE.out);
  const float = (k: number) => Math.sin((frame + k * 11) / 14) * 4 * u * progress(frame, MEET + 20, 20);

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {orbitLines > 0.01 &&
          rots.map((r, k) => (
            <ellipse
              key={k}
              cx={markCx}
              cy={markCy}
              rx={rx * shrinkAt(frame)}
              ry={ry * shrinkAt(frame)}
              fill="none"
              stroke={alpha(p.ink, 0.22)}
              strokeWidth={2 * u}
              strokeDasharray={`${4 * u} ${10 * u}`}
              transform={`rotate(${(r * 180) / Math.PI} ${markCx} ${markCy})`}
              opacity={orbitLines}
            />
          ))}
        {frame < MEET &&
          [0, 1, 2].map((k) =>
            Array.from({ length: 9 }, (_, j) => {
              const pos = posAt(k, Math.max(0, frame - j * 0.55));
              const fade = 1 - j / 9;
              return (
                <circle
                  key={`${k}-${j}`}
                  cx={pos.x}
                  cy={pos.y}
                  r={dotR * appear * fade * (1 + 0.22 * pos.depth) * (j === 0 ? 1 : 0.8)}
                  fill={colors[k]}
                  opacity={j === 0 ? 1 : fade * 0.45}
                />
              );
            }),
          )}
        {frame >= MEET && (
          <circle cx={markCx} cy={markCy} r={mix(dotR * 2, m * 3.2, shock)} fill="none" stroke={p.ink} strokeWidth={mix(10, 1, shock) * u} opacity={1 - shock} />
        )}
        {frame >= MEET &&
          [0, 1, 2].map((k) => {
            // Each dot flies to its slot and grows into its shape (tiny shapes read as dots).
            const pp = progress(frame, MEET + k * 2.5, 14, (x) => x);
            const fly = EASE.back(pp);
            const s = mix((dotR * 2) / m, 1, EASE.back(clamp(pp * 1.15)));
            const out = exit(k);
            const x = mix(markCx, slots[k].x, fly);
            const y = mix(markCy, slots[k].y, fly) + float(k);
            const spin = (1 - EASE.out(pp)) * (k === 1 ? -140 : k === 2 ? 140 : 0);
            return <path key={k} d={paths[k]} fill={colors[k]} transform={`translate(${x} ${y}) rotate(${spin}) scale(${s * (1 - out)})`} />;
          })}
      </svg>

      {/* Name: letters rise out of a mask */}
      <div style={{ position: "absolute", left: nameLeft - nameSize * 0.1, top: nameCap - 0.3 * nameSize, width: nameW + nameSize * 0.2, height: capH + 0.55 * nameSize, overflow: "hidden" }}>
        <div style={{ ...fontCss("display800", nameSize), position: "absolute", left: nameSize * 0.1, top: 0.3 * nameSize - capTopOf("display800", nameSize), display: "flex", color: p.ink }}>
          {letters(name).map((ch, i) => {
            const lp = EASE.out(progress(frame, MEET + 10 + i * 1.5, 14, (x) => x));
            const out = exit(3 + i * 0.3);
            return (
              <span key={i} style={{ display: "inline-block", transform: `translateY(${((1 - lp) + out) * 1.45 * nameSize}px)` }}>
                {ch}
              </span>
            );
          })}
        </div>
      </div>
      {tagText && (
        <div
          style={{
            ...fontCss("mono400", tagSize, 0.26),
            position: "absolute",
            left: tagLeft,
            top: tagCap - capTopOf("mono400", tagSize),
            color: alpha(p.ink, 0.85),
            opacity: progress(frame, MEET + 22, 10) * (1 - exit(4)),
            transform: `translateY(${(1 - EASE.out(progress(frame, MEET + 22, 14, (x) => x))) * 14 * u}px)`,
          }}
        >
          {tagText}
        </div>
      )}

      <Sfx name="whoosh" at={2} volume={0.35} enabled={sound} />
      <Sfx name="riser" at={Math.max(0, MEET - 60)} volume={0.3} enabled={sound} />
      <Sfx name="hit" at={MEET} volume={0.6} enabled={sound} />
      {[0, 1, 2].map((k) => (
        <Sfx key={k} name="pop" at={MEET + 6 + k * 2.5} volume={0.45} enabled={sound} />
      ))}
      <Sfx name="swoosh" at={MEET + 8} volume={0.35} enabled={sound} />
      <Sfx name="whoosh-reverse" at={EXIT - 6} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

export const logoOrbitEntry = defineEntry<LogoOrbitProps>({
  id: "intro-logo-orbit",
  category: "intros",
  title: "Órbita de logo",
  description:
    "Tres puntos orbitan con estela, se cierran en espiral y chocan en el centro; salen convertidos en un logo geométrico (círculo, cuadrado y triángulo) y aparece el nombre de la marca.",
  component: LogoOrbit,
  defaultProps: { name: "Órbita", tagline: "Estudio de motion", sound: true },
  propsDoc: {
    name: "Nombre de la marca, al lado del logo en horizontal y debajo en vertical.",
    tagline: "Bajada en mono debajo del nombre. Vacío para no mostrarla.",
    sound: "Si suenan las órbitas, la subida, el choque, los «pop» de las formas y la salida.",
  },
  durationInFrames: 120,
  stillFrame: 70,
  palette: "violeta-crema",
  sounds: ["whoosh", "riser", "hit", "pop", "swoosh", "whoosh-reverse"],
  tags: ["intro", "logo", "órbita", "formas", "marca", "geométrico"],
  tips: [
    "Para marcas, estudios o productos sin logo propio: el logo geométrico es neutro y toma los colores de la paleta.",
    "Con nombres largos el conjunto se achica solo para entrar en el área segura.",
  ],
});
