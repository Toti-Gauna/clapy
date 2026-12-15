import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeCamera } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, progress, Sfx, useClapy } from "../../system";
import { fontSpec, fontStyle, useFontsReady } from "../text/_shared";
import { fitText, LINE, wrapText } from "./_shared";

export type ChecklistProps = {
  title: string;
  items: string[];
  /** Frames between one check and the next. */
  every: number;
  sound: boolean;
};

const TITLE = fontSpec("display", false, { weight: 700, tracking: -0.02 });
const ITEM = fontSpec("ui", false, { weight: 600, tracking: -0.01 });
const ITEM_LH = 1.3;

/** A panel with a list whose items get ticked one by one: the box fills and the check draws on. */
export function Checklist({ title, items, every, sound }: ChecklistProps) {
  const frame = useCurrentFrame();
  const { u, ut, box, palette, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const list = (items ?? []).map((s) => String(s ?? "")).filter((s) => s.trim());
  const n = list.length;
  const out = durationInFrames - 22;
  const p = (start: number, dur: number, ease = EASE.out) => progress(frame, start, dur, ease);

  const pad = 40 * ut;
  const itemSize = 34 * ut;
  const boxS = 42 * ut;
  const boxGap = 22 * ut;
  const rowGap = 18 * ut;
  const ruleGap = 24 * ut;
  const maxW = Math.min(isPortrait ? box.width : box.width * (isSquare ? 0.66 : 0.42), 860 * ut);
  const rows = list.map((it) => wrapText(it, ITEM, itemSize, maxW - pad * 2 - boxS - boxGap, ready, 2));
  const tt = title ? fitText(title, TITLE, { maxWidth: maxW - pad * 2, maxSize: 46 * ut, maxLines: 2 }, ready) : null;
  const contentW = Math.max(tt ? tt.width : 0, ...rows.map((r) => boxS + boxGap + r.width));
  const panelW = Math.min(maxW, Math.max(contentW, 300 * ut) + pad * 2 + 4 * u + 4);
  const rowH = rows.map((r) => Math.max(boxS, r.lines.length * itemSize * ITEM_LH));
  const titleH = tt ? tt.lines.length * tt.size * 1.12 : 0;
  const ruleH = Math.max(1, 3 * u);
  const bw = Math.max(1, 2 * u);
  const panelH = bw * 2 + pad * 2 + (tt ? titleH + ruleGap * 2 + ruleH : 0) + rowH.reduce((a, h) => a + h, 0) + rowGap * Math.max(0, n - 1);

  // Landscape: left, centered in height. Square: bottom left (the speaker sits in the middle). Portrait: bottom.
  const place = isPortrait
    ? { left: box.x + (box.width - panelW) / 2, top: box.y + box.height - panelH - 30 * u }
    : isSquare
      ? { left: box.x, top: box.y + box.height - panelH }
      : { left: box.x, top: box.y + (box.height - panelH) / 2 };

  const checkAt = list.map((_, i) => 34 + i * Math.max(4, every));
  const panelIn = p(0, 18);
  const panelOut = p(out + 6, 14, EASE.in);
  const radius = 30 * ut;

  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          ...place,
          width: panelW,
          height: panelH,
          padding: pad,
          borderRadius: radius,
          backgroundColor: palette.paper,
          border: `${bw}px solid ${alpha(palette.ink, 0.14)}`,
          clipPath: `inset(0 0 ${Math.max(1 - panelIn, panelOut) * 100}% 0 round ${radius}px)`,
          transform: `translateY(${(1 - panelIn) * 24 * u}px)`,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {tt && (
          <>
            {tt.lines.map((line, i) => (
              <div key={i} style={{ overflow: "hidden", paddingBottom: "0.1em", marginBottom: "-0.1em" }}>
                <div
                  style={{
                    ...fontStyle(TITLE, tt.size),
                    lineHeight: 1.12,
                    color: palette.ink,
                    transform: `translateY(${(1 - p(6 + i * 3, 18) + p(out - 4, 10, EASE.in)) * 112}%)`,
                  }}
                >
                  {line}
                </div>
              </div>
            ))}
            <div
              style={{
                height: ruleH,
                margin: `${ruleGap}px 0`,
                backgroundColor: alpha(palette.ink, 0.18),
                transform: `scaleX(${p(12, 18, EASE.inOut) * (1 - p(out - 2, 10, EASE.in))})`,
                transformOrigin: "left",
              }}
            />
          </>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: rowGap }}>
          {rows.map((r, i) => {
            const appear = p(14 + i * 4, 16) * (1 - p(out - 8 + i * 2, 10, EASE.in));
            const c = checkAt[i];
            const fill = p(c, 10, EASE.back);
            const draw = p(c + 3, 12);
            const done = p(c, 10);
            const color = palette.kind === "multi" ? accentAt(palette, i) : palette.ink;
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: boxGap,
                  height: rowH[i],
                  opacity: appear,
                  transform: `translateX(${(1 - appear) * -30 * u}px)`,
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: boxS,
                    height: boxS,
                    flexShrink: 0,
                    marginTop: Math.max(0, (itemSize * ITEM_LH - boxS) / 2),
                    borderRadius: 11 * ut,
                    border: `${Math.max(1, 3 * u)}px solid ${alpha(palette.ink, 0.45 * (1 - done))}`,
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      inset: -Math.max(1, 3 * u),
                      borderRadius: 11 * ut,
                      backgroundColor: color,
                      transform: `scale(${fill})`,
                    }}
                  />
                  <svg viewBox="0 0 24 24" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
                    <path
                      d="M5.5 12.5 L10 17 L18.5 7.5"
                      fill="none"
                      stroke={onColor(palette, color)}
                      strokeWidth={3.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pathLength={1}
                      strokeDasharray="1 1"
                      strokeDashoffset={1 - draw}
                      opacity={draw > 0.001 ? 1 : 0}
                    />
                  </svg>
                </div>
                <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
                  {r.lines.map((line, k) => (
                    <div key={k} style={{ ...fontStyle(ITEM, itemSize), ...LINE, lineHeight: ITEM_LH, color: alpha(palette.ink, 0.5 + 0.5 * done) }}>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Sfx name="swish-up" at={0} volume={0.3} enabled={sound} />
      {checkAt.map((c, i) => (
        <Sfx key={i} name="tick" at={c} volume={0.6} enabled={sound} />
      ))}
      {n > 0 && <Sfx name="ding" at={checkAt[n - 1] + 8} volume={0.55} enabled={sound} />}
    </AbsoluteFill>
  );
}

function ChecklistDemo(props: ChecklistProps) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <Checklist {...props} />
    </AbsoluteFill>
  );
}

export const checklistEntry = defineEntry<ChecklistProps>({
  id: "ov-checklist",
  category: "overlays",
  title: "Checklist",
  description:
    "Un panel con una lista que se va tildando de a un ítem: la casilla se llena con un rebote y el tilde se dibuja, con un tic por ítem y un «ding» al completar.",
  component: ChecklistDemo,
  defaultProps: {
    title: "Antes de publicar",
    items: ["Guion aprobado", "Voz grabada", "Edición con Clapy", "Miniatura lista"],
    every: 16,
    sound: true,
  },
  propsDoc: {
    title: "Título del panel. Vacío para mostrar solo la lista.",
    items: "Ítems de la lista, en orden. Cada uno usa hasta dos líneas.",
    every: "Cuadros entre un tilde y el siguiente (16 ≈ medio segundo).",
    sound: "Si suena un tic con cada tilde y un «ding» al final.",
  },
  durationInFrames: 150,
  stillFrame: 98,
  palette: "crema-tinta",
  sounds: ["swish-up", "tick", "ding"],
  tags: ["checklist", "lista", "pasos", "tareas", "tilde"],
  tips: [
    "Con 3 a 5 ítems cortos se lee de un vistazo; si son más, partilo en dos paneles.",
    "Sincronizá every con la voz: que cada tilde caiga cuando lo nombrás.",
    "En horizontal queda a la izquierda, centrado en alto: dejá a la persona del lado derecho del cuadro.",
  ],
});
