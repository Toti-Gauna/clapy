import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, progress, Sfx, useClapy } from "../../system";
import { dotPosition, layoutMonogram, MonoStrokes } from "../intros/KineticGate";
import { capHeightOf, capTopOf, clamp, contrasts, fitSize, fontCss, initials, textWidth, wobble } from "../intros/_shared";

export type Credit = { role: string; name: string };

export type CreditsProps = {
  title: string;
  credits: Credit[];
  name: string;
  monogram: string;
  sound: boolean;
};

const lin = (x: number) => x;
const ROLE_KEY = "mono700";
const NAME_KEY = "display700";
const ROLE_LS = 0.16;

/** Trapezoid velocity profile: accelerates for `a`, cruises, decelerates for `d` (fractions of 1). */
function trapezoid(t: number, a = 0.14, d = 0.3): number {
  const x = clamp(t);
  const v = 1 / (1 - a / 2 - d / 2);
  if (x < a) return (v * x * x) / (2 * a);
  if (x <= 1 - d) return v * (a / 2 + (x - a));
  return 1 - (v * (1 - x) * (1 - x)) / (2 * d);
}

/** Rolling credits under a pinned title; the roll slows down and stops on the monogram and the name. */
export function Credits({ title, credits, name, monogram, sound }: CreditsProps) {
  const frame = useCurrentFrame();
  const { width, box, u, ut, palette: p, isLandscape, durationInFrames: D } = useClapy();
  const duo = p.kind === "duo";
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const rows = credits.filter((c) => c.role.trim() || c.name.trim());

  // Pinned title.
  const tText = title.trim();
  const tSize = tText ? Math.min(isLandscape ? 96 * ut : 104 * ut, fitSize(tText, "display800", box.width * 0.8, Infinity)) : 0;
  const tCap = capHeightOf("display800", tSize);
  const winTop = tText ? box.y + tCap + 70 * u : box.y;
  const winBottom = box.y + box.height;

  // Rows: role and name side by side in landscape, stacked otherwise.
  const rSize = isLandscape ? 30 * ut : 26 * ut;
  const rCap = capHeightOf(ROLE_KEY, rSize);
  const colGap = 34 * u;
  const nameMaxW = isLandscape ? box.width / 2 - colGap : box.width * 0.92;
  const nBase = isLandscape ? 66 * ut : 60 * ut;
  const fits = rows.map((r) => fitSize(r.name, NAME_KEY, nameMaxW, nBase));
  const nSize = Math.max(nBase * 0.62, Math.min(nBase, ...fits));
  const nCap = capHeightOf(NAME_KEY, nSize);
  const rowH = isLandscape ? nCap : rCap + 0.62 * nSize + nCap;
  const rowGap = isLandscape ? nSize * 1.55 : nSize * 1.3;

  // The closing block: monogram with its dot, and the name.
  const mono = layoutMonogram(monogram.trim() || initials(name));
  const mH = isLandscape ? 180 * u : 190 * u;
  const dp0 = dotPosition(mono, 0, 0, mH);
  const endSize = Math.min(isLandscape ? 88 * ut : 84 * ut, fitSize(name, NAME_KEY, box.width * 0.86, Infinity));
  const endCap = capHeightOf(NAME_KEY, endSize);
  const monoTopOff = dp0.y - dp0.r; // above the monogram center
  const endH = -monoTopOff + mH / 2 + 0.55 * endSize + endCap;

  // Content positions (relative to the content top).
  const rowTops = rows.map((_, i) => i * (rowH + rowGap));
  const listH = rows.length ? rowTops[rows.length - 1] + rowH : 0;
  // Gap before the closing block: big enough that the last credit has left the window when it stops.
  const endTop = rows.length ? listH + Math.max(rowGap * 2.2, cy - endH / 2 - winTop + 30 * u) : 0;
  const endCenterOff = endTop + endH / 2;

  // Scroll: from the first row entering at the bottom of the window to the closing block centered.
  const ROLL0 = 6;
  const ROLL1 = D - 46;
  const roll = trapezoid(progress(frame, ROLL0, ROLL1 - ROLL0, lin));
  const startTop = winBottom + 10 * u;
  const endContentTop = cy - endCenterOff;
  const contentTop = mix(startTop, endContentTop, roll);

  // Title in and out, closing block, exit.
  const titleIn = EASE.out(progress(frame, 0, 16, lin));
  const titleOut = EASE.in(progress(frame, ROLL1 - 26, 14, lin));
  const DRAW0 = ROLL1 - 12;
  const draw = mono.glyphs.map((_, k) => EASE.inOut(progress(frame, DRAW0 + k * 6, 14, lin)));
  const dotAt = DRAW0 + mono.glyphs.length * 6 + 6;
  const dotIn = EASE.back(progress(frame, dotAt, 9, lin));
  const dotSquash = wobble(frame - (dotAt + 6), 0.22, 1.6, 1.3);
  const fadeOut = EASE.in(progress(frame, D - 12, 11, lin));

  const roleColor = (i: number) => (!duo && contrasts(accentAt(p, i), p.paper, 0.15) ? accentAt(p, i) : alpha(p.ink, 0.62));
  const ec = contentTop + endTop; // closing block top
  const monoCx = cx;
  const monoCy = ec - monoTopOff;
  const dp = dotPosition(mono, monoCx, monoCy, mH);
  const s = mH / 100;
  const visible = (top: number, h: number) => top + h > winTop - 40 * u && top < winBottom + 40 * u;
  const fadeH = 130 * u;

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      <AbsoluteFill style={{ opacity: 1 - fadeOut }}>
        {rows.map((r, i) => {
          const top = contentTop + rowTops[i];
          if (!visible(top, rowH)) return null;
          const nameW = textWidth(r.name, NAME_KEY, nSize);
          const ns = nameW > nameMaxW ? (nSize * nameMaxW) / nameW : nSize;
          const role = r.role.toUpperCase();
          if (isLandscape) {
            const roleW = textWidth(role, ROLE_KEY, rSize, ROLE_LS);
            return (
              <div key={i}>
                <div style={{ ...fontCss(ROLE_KEY, rSize, ROLE_LS), position: "absolute", left: cx - colGap - roleW, top: top + (nCap - rCap) / 2 - capTopOf(ROLE_KEY, rSize), color: roleColor(i) }}>
                  {role}
                </div>
                <div style={{ position: "absolute", left: cx - 5 * u, top: top + nCap / 2 - 5 * u, width: 10 * u, height: 10 * u, backgroundColor: duo ? p.ink : accentAt(p, i), transform: "rotate(45deg)" }} />
                <div style={{ ...fontCss(NAME_KEY, ns), position: "absolute", left: cx + colGap, top: top + (nCap - capHeightOf(NAME_KEY, ns)) / 2 - capTopOf(NAME_KEY, ns), color: p.ink }}>
                  {r.name}
                </div>
              </div>
            );
          }
          return (
            <div key={i}>
              <div style={{ ...fontCss(ROLE_KEY, rSize, ROLE_LS), position: "absolute", left: cx, top: top - capTopOf(ROLE_KEY, rSize), transform: "translateX(-50%)", paddingLeft: ROLE_LS * rSize, color: roleColor(i) }}>
                {role}
              </div>
              <div style={{ ...fontCss(NAME_KEY, ns), position: "absolute", left: cx, top: top + rCap + 0.62 * nSize - capTopOf(NAME_KEY, ns), transform: "translateX(-50%)", color: p.ink }}>
                {r.name}
              </div>
            </div>
          );
        })}

        {/* Closing block: the monogram writes itself, the dot drops in, the name sits under it. */}
        {visible(ec, endH) && (
          <>
            <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              <g transform={`translate(${monoCx - (mono.width / 2) * s} ${monoCy - 50 * s}) scale(${s})`}>
                <MonoStrokes layout={mono} draw={draw} color={p.ink} />
              </g>
              {dotIn > 0.001 && (
                <ellipse
                  cx={dp.x}
                  cy={dp.y - (1 - Math.min(1, dotIn)) * mH * 0.5 + dp.r * dotSquash}
                  rx={dp.r * dotIn * (1 + dotSquash * 0.8)}
                  ry={dp.r * dotIn * (1 - dotSquash)}
                  fill={duo ? p.ink : accentAt(p, 0)}
                />
              )}
            </svg>
            <div
              style={{
                ...fontCss(NAME_KEY, endSize),
                position: "absolute",
                left: cx,
                top: ec + endH - endCap - capTopOf(NAME_KEY, endSize),
                transform: "translateX(-50%)",
                color: p.ink,
              }}
            >
              {name}
            </div>
          </>
        )}
      </AbsoluteFill>

      {/* Soft edges of the scroll window, in the background color. */}
      <div style={{ position: "absolute", left: 0, width, top: winTop - 2 * u, height: fadeH, background: `linear-gradient(${p.paper}, ${alpha(p.paper, 0)})` }} />
      <div style={{ position: "absolute", left: 0, width, top: winBottom - fadeH, height: fadeH + 2 * u, background: `linear-gradient(${alpha(p.paper, 0)}, ${p.paper})` }} />
      <div style={{ position: "absolute", left: 0, width, top: winBottom, bottom: 0, backgroundColor: p.paper }} />
      {tText && <div style={{ position: "absolute", left: 0, width, top: 0, height: winTop - 2 * u, backgroundColor: p.paper }} />}

      {/* Pinned title with an accent bar. */}
      {tText && (
        <div style={{ opacity: 1 - titleOut, transform: `translateY(${-titleOut * 40 * u}px)` }}>
          <div style={{ position: "absolute", left: cx - textWidth(tText, "display800", tSize) / 2 - 0.1 * tSize, top: box.y - 0.3 * tSize, width: textWidth(tText, "display800", tSize) + 0.2 * tSize, height: tCap + 0.6 * tSize, overflow: "hidden" }}>
            <div style={{ ...fontCss("display800", tSize), position: "absolute", left: 0.1 * tSize, top: 0.3 * tSize - capTopOf("display800", tSize), transform: `translateY(${(1 - titleIn) * (tCap + 0.6 * tSize)}px)`, color: p.ink }}>
              {tText}
            </div>
          </div>
          <div style={{ position: "absolute", left: cx - 40 * u * titleIn, top: box.y + tCap + 26 * u, width: 80 * u * titleIn, height: 6 * u, backgroundColor: duo ? p.ink : accentAt(p, 0) }} />
        </div>
      )}

      <Sfx name="swish-up" at={0} volume={0.3} enabled={sound} />
      {rows.map((_, i) => {
        // A soft tick when each row crosses the middle of the window.
        const target = (winTop + winBottom) / 2 - rowTops[i] - rowH / 2;
        let at = -1;
        for (let f = ROLL0; f <= ROLL1; f++) {
          const top = mix(startTop, endContentTop, trapezoid(progress(f, ROLL0, ROLL1 - ROLL0, lin)));
          if (top <= target) {
            at = f;
            break;
          }
        }
        return at >= 0 ? <Sfx key={i} name="tick" at={at} volume={0.16} enabled={sound} /> : null;
      })}
      <Sfx name="pop" at={dotAt + 4} volume={0.45} enabled={sound} />
      <Sfx name="ding" at={dotAt + 6} volume={0.3} enabled={sound} />
    </AbsoluteFill>
  );
}

export const creditsEntry = defineEntry<CreditsProps>({
  id: "outro-credits",
  category: "outros",
  title: "Créditos",
  description:
    "Créditos que suben con un arranque y un frenado suaves debajo de un título fijo, y terminan quietos en el monograma y el nombre de quien firma.",
  component: Credits,
  defaultProps: {
    title: "Créditos",
    credits: [
      { role: "Idea y dirección", name: "Martina Sol" },
      { role: "Guion", name: "Martina Sol" },
      { role: "Edición y motion", name: "Clapy" },
      { role: "Música y efectos", name: "Hechos con código" },
      { role: "Tipografías", name: "Unbounded e Inter" },
      { role: "Gracias a", name: "Vos, por mirar" },
    ],
    name: "Martina Sol",
    monogram: "MS",
    sound: true,
  },
  propsDoc: {
    title: "Título fijo arriba. Vacío para que los créditos usen toda la altura.",
    credits: "Lista de créditos, cada uno con `role` (rol, chico en mono) y `name` (nombre, grande). Los nombres largos se achican para entrar.",
    name: "Nombre con el que termina la lista, debajo del monograma.",
    monogram: "Iniciales que se dibujan al final (letras A–Z y números). Vacío usa las iniciales del nombre.",
    sound: "Si suenan el arranque, un tic suave por cada crédito y el cierre.",
  },
  durationInFrames: 180,
  stillFrame: 70,
  palette: "blanco-negro",
  sounds: ["swish-up", "tick", "pop", "ding"],
  tags: ["cierre", "créditos", "equipo", "scroll", "firma"],
  tips: [
    "La velocidad se adapta a la duración: con muchos créditos, alargá el video para que se puedan leer (alrededor de un segundo por crédito).",
    "En horizontal el rol y el nombre van enfrentados; en vertical se apilan centrados.",
  ],
});
