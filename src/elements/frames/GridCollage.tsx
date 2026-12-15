import { Children, type ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { DemoScene, FakeCamera, FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, mix, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { accentOn, Scaled, Slot, useLife } from "./_shared";

export type GridCollageProps = {
  /** 2x2, 3x3 or 1x3 (a row in landscape and square, a column in portrait). */
  layout: "2x2" | "3x3" | "1x3";
  /** Space between tiles, in units. */
  gap: number;
  /** Small numbered tag on each tile. */
  labels: boolean;
  sound: boolean;
};

/** Columns, rows and tile size of a layout inside the safe area, for the current orientation. */
export function gridGeometry(layout: GridCollageProps["layout"], gap: number, { box, u, isPortrait }: { box: { width: number; height: number }; u: number; isPortrait: boolean }) {
  const { cols, rows } =
    layout === "3x3" ? { cols: 3, rows: 3 } : layout === "1x3" ? (isPortrait ? { cols: 1, rows: 3 } : { cols: 3, rows: 1 }) : { cols: 2, rows: 2 };
  const g = Math.max(0, gap) * u;
  return { cols, rows, g, tw: (box.width - g * (cols - 1)) / cols, th: (box.height - g * (rows - 1)) / rows };
}

/**
 * A grid of tiles inside the safe area. Each child is one tile (they repeat if there are fewer
 * children than tiles). Tiles pop in staggered along the diagonal and leave in reverse.
 */
export function GridCollage({ layout, gap, labels, sound, children }: GridCollageProps & { children?: ReactNode }) {
  const { frame, durationInFrames } = useLife(1, 1);
  const clapy = useClapy();
  const { fps, u, ut, box, palette, font } = clapy;
  const items = Children.toArray(children);
  const { cols, rows, g, tw, th } = gridGeometry(layout, gap, clapy);
  const radius = Math.min(26 * u, Math.min(tw, th) * 0.08);
  const step = cols * rows > 4 ? 4 : 6;
  const maxDiag = cols + rows - 2;
  const outStart = durationInFrames - 18 - maxDiag * 3;
  const tagBg = palette.kind === "multi" ? palette.paper : palette.ink;

  const tiles = [];
  const ticks = new Set<number>();
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const diag = r + c;
      const delay = 4 + diag * step;
      ticks.add(delay);
      const s = pop(frame, fps, delay, { damping: 14, stiffness: 160 });
      const open = progress(frame, delay, 16, EASE.out);
      const out = progress(frame, outStart + (maxDiag - diag) * 3, 14, EASE.in);
      const reveal = open * (1 - out);
      const kb = mix(1.18, 1, open) + progress(frame, delay, durationInFrames, EASE.linear) * 0.06;
      const tag = pop(frame, fps, delay + 10) * (1 - out);
      tiles.push(
        <div
          key={i}
          style={{
            position: "absolute",
            left: box.x + c * (tw + g),
            top: box.y + r * (th + g),
            width: tw,
            height: th,
            transform: `scale(${mix(0.72, 1, s) - out * 0.12})`,
            clipPath: `inset(${(1 - reveal) * 50}% round ${radius}px)`,
          }}
        >
          <Slot style={{ inset: 0, backgroundColor: palette.ink }} radius={radius}>
            <AbsoluteFill style={{ transform: `scale(${kb})` }}>{items.length ? items[i % items.length] : null}</AbsoluteFill>
          </Slot>
          {labels && (
            <div
              style={{
                position: "absolute",
                left: Math.min(22 * u, tw * 0.06),
                top: Math.min(22 * u, th * 0.06),
                padding: `${6 * ut}px ${12 * ut}px`,
                borderRadius: 8 * ut,
                backgroundColor: tagBg,
                color: onColor(palette, tagBg),
                fontFamily: font.mono,
                fontWeight: 700,
                fontSize: Math.min(20 * ut, th * 0.09),
                letterSpacing: "0.1em",
                transform: `scale(${tag})`,
                transformOrigin: "0 0",
                display: "flex",
                alignItems: "center",
                gap: 8 * ut,
              }}
            >
              <div style={{ width: 9 * ut, height: 9 * ut, borderRadius: 2 * ut, backgroundColor: accentOn(palette, i, tagBg) }} />
              {String(i + 1).padStart(2, "0")}
            </div>
          )}
        </div>,
      );
    }
  }
  return (
    <AbsoluteFill>
      {tiles}
      {[...ticks].map((t, k) => (
        <Sfx key={t} name={k === 0 ? "pop" : "tick"} at={t} volume={k === 0 ? 0.5 : 0.35} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

/** Demo tile number `i`: a scene card, a camera or a screen, in turns. */
function DemoTile({ i, tw, th }: { i: number; tw: number; th: number }) {
  const frame = useCurrentFrame();
  const { width, height } = useClapy();
  const kind = i % 3;
  if (kind === 0) {
    return (
      <Scaled width={tw} height={th} vw={width} vh={height}>
        <DemoScene label={String.fromCharCode(65 + Math.floor(i / 3))} title={`Toma ${i + 1}`} variant={(i / 3) * 2} />
      </Scaled>
    );
  }
  if (kind === 1) return <FakeCamera />;
  return <FakeScreen chrome={false} taskbar={false} title={`Proyecto ${i + 1}`} scroll={((Math.sin(frame / 40 + i) + 1) / 2) * 0.3} />;
}

function GridCollageDemo(props: GridCollageProps) {
  const { cols, rows, tw, th } = gridGeometry(props.layout, props.gap, useClapy());
  return (
    <GridCollage {...props}>
      {Array.from({ length: cols * rows }, (_, i) => (
        <DemoTile key={i} i={i} tw={tw} th={th} />
      ))}
    </GridCollage>
  );
}

export const gridCollageEntry = defineEntry<GridCollageProps>({
  id: "fr-grid-collage",
  category: "frames",
  title: "Collage en grilla",
  description:
    "Una grilla de 2×2, 3×3 o 1×3 dentro del área segura que se adapta a la orientación. Las fichas aparecen escalonadas en diagonal, cada una con su toma, y se van en orden inverso.",
  component: GridCollageDemo,
  defaultProps: { layout: "2x2", gap: 18, labels: true, sound: true },
  propsDoc: {
    layout: "Forma de la grilla: 2x2, 3x3 o 1x3 (fila en horizontal y cuadrado, columna en vertical).",
    gap: "Separación entre fichas, en unidades (18 = 18 px en Full HD).",
    labels: "Si cada ficha lleva un número chico (01, 02…).",
    sound: "Si suena un «pop» con la primera ficha y un «tick» con cada diagonal.",
  },
  durationInFrames: 150,
  stillFrame: 70,
  palette: "cinetica",
  sounds: ["pop", "tick"],
  tags: ["grilla", "collage", "mosaico", "varias tomas", "galería"],
  tips: [
    "Cada hijo es una ficha; si pasás menos hijos que fichas, se repiten en orden.",
    "Para clips con texto o caras, 2x2 y 1x3 se leen mejor que 3x3, sobre todo en vertical.",
    "Si una toma está hecha para pantalla completa (como DemoScene), envolvela en Scaled para que se achique entera en vez de recortarse.",
  ],
});
