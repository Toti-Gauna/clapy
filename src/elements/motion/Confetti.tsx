import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, pop, progress, Sfx, useClapy } from "../../system";
import { clamp, mod, seg } from "./_shared";

export type ConfettiProps = {
  /** "burst": from a point; "cannons": from both bottom corners; "rain": falls forever. */
  mode: "burst" | "cannons" | "rain";
  /** Number of pieces (20 to 300). */
  count: number;
  /** Frame of the burst (burst and cannons). */
  delay: number;
  /** Burst point, 0 to 1 across the frame. */
  x: number;
  /** Burst point, 0 to 1 down the frame. */
  y: number;
  /** Launch strength (1 = normal). */
  power: number;
  /** Which pieces to draw: all, the ones behind or the ones in front (to sandwich a text). */
  layer: "all" | "back" | "front";
  seed: number;
  sound: boolean;
};

type Piece = {
  px: number;
  py: number;
  w: number;
  h: number;
  rot: number;
  flip: number;
  color: string;
  grow: number;
  square: boolean;
  depth: number;
};

/**
 * Binary confetti: squares and strips that shoot out, brake in the air, fall with a flutter and
 * flip in 3D (a square's back face is drawn hollow, so it reads in two tones even in a dúo
 * palette). A third of the pieces fly in front and the rest behind, smaller and dimmer: render
 * layer "back", then your text, then layer "front" for real depth. The physics are closed-form
 * (drag + gravity), so any frame renders on its own.
 */
export function Confetti({
  mode = "burst",
  count = 140,
  delay = 0,
  x = 0.5,
  y = 0.5,
  power = 1,
  layer = "all",
  seed = 7,
  sound = true,
}: Partial<ConfettiProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, palette, box } = useClapy();
  const duo = palette.kind === "duo";
  const n = clamp(Math.round(count), 1, 300);
  const t = (frame - delay) / fps;
  const g = 900 * u;
  // Reach further sideways in landscape and higher in portrait.
  const wide = Math.pow(clamp(box.width / box.height, 1, 2), 0.7);
  const tall = Math.pow(clamp(box.height / box.width, 1, 2), 0.7);
  const key = `confetti-${seed}`;

  const pieces: Piece[] = [];
  for (let i = 0; i < n; i++) {
    const r = (name: string) => random(`${key}-${i}-${name}`);
    const z = r("z");
    const front = z < 0.34;
    if ((layer === "back" && front) || (layer === "front" && !front)) continue;
    // 1 for the pieces in front, down to 0.6 for the farthest ones.
    const depth = front ? 1 : 0.6 + 0.3 * (1 - (z - 0.34) / 0.66);
    const square = r("kind") < 0.55;
    const w = (square ? 20 + 14 * r("w") : 9 + 5 * r("w")) * u * (front ? 1.15 : depth);
    const h = square ? w : (34 + 20 * r("h")) * u * (front ? 1.15 : depth);
    const k = 2.2 + r("drag") * 1.0;
    const swayA = (22 + 40 * r("swayA")) * u;
    const swayW = 3.5 + r("swayW") * 3.5;
    const ph = r("ph") * Math.PI * 2;
    const color = duo ? palette.ink : accentAt(palette, i);
    let px: number;
    let py: number;
    let tt: number;
    let launch = 1;
    if (mode === "rain") {
      // Falls forever: each piece wraps back to the top while it is out of sight.
      tt = frame / fps;
      const fall = (140 + 160 * r("v")) * u;
      const span = H + 200 * u;
      px = r("x") * W + Math.sin(tt * swayW * 0.6 + ph) * swayA;
      py = mod(r("y") * span + fall * tt, span) - 100 * u;
    } else {
      if (t < 0) continue;
      tt = t;
      let x0 = W * x;
      let y0 = H * y;
      let vx: number;
      let vy: number;
      if (mode === "cannons") {
        const left = i % 2 === 0;
        x0 = left ? box.x : box.x + box.width;
        y0 = box.y + box.height;
        // Nearly straight up, so the fastest pieces climb to about 4/5 of the safe area.
        const a = -Math.PI / 2 + (left ? 1 : -1) * (0.06 + 0.34 * r("a"));
        const v = box.height * (1.6 + 1.3 * Math.sqrt(r("s"))) * power;
        vx = Math.cos(a) * v * wide;
        vy = Math.sin(a) * v;
      } else {
        const a = -Math.PI / 2 + (r("a") - 0.5) * 2 * 2.0;
        const v = (500 + 1700 * Math.sqrt(r("s"))) * u * power;
        vx = Math.cos(a) * v * wide;
        vy = Math.sin(a) * v * (Math.sin(a) < 0 ? tall : 1);
      }
      const e = Math.exp(-k * t);
      launch = 1 - e;
      px = x0 + (vx * launch) / k + swayA * launch * Math.sin(t * swayW + ph);
      py = y0 + (vy * launch) / k + (g / k) * t - (g / (k * k)) * launch;
    }
    const m = 60 * u;
    if (py > H + m || py < -H || px < -m || px > W + m) continue;
    const rot = r("rot") * 360 + (r("spin") - 0.5) * 520 * tt + (r("kick") - 0.5) * 360 * launch;
    const flip = Math.cos((4 + 8 * r("flip")) * tt + ph + 5 * launch);
    const grow = mode === "rain" ? 1 : progress(frame, delay, 4 + r("g") * 5, EASE.out);
    pieces.push({ px, py, w, h, rot, flip, color, grow, square, depth });
  }

  // The pop at the burst point: a quick disc and a ring that runs away.
  const f = frame - delay;
  const disc = f < 0 ? 0 : seg(f, 0, 3, EASE.out) * (1 - seg(f, 3, 10, EASE.in));
  const ring = progress(frame, delay, 16, EASE.out);
  const popColor = duo ? palette.ink : accentAt(palette, 1);
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
          {mode === "burst" && layer !== "front" && f >= 0 && ring < 1 && (
            <>
              <circle cx={W * x} cy={H * y} r={36 * u * disc * power} fill={popColor} />
              <circle
                cx={W * x}
                cy={H * y}
                r={(40 + 200 * ring) * u * power}
                fill="none"
                stroke={popColor}
                strokeWidth={18 * u * (1 - ring)}
              />
            </>
          )}
          {pieces.map((p, i) => {
            const front = p.flip >= 0 || !p.square;
            const sy = Math.max(0.08, Math.abs(p.flip));
            return (
              <rect
                key={i}
                x={-p.w / 2}
                y={-p.h / 2}
                width={p.w}
                height={p.h}
                fill={front ? p.color : "none"}
                stroke={front ? undefined : p.color}
                strokeWidth={front ? undefined : p.w * 0.24}
                opacity={p.depth < 1 ? 0.35 + 0.65 * ((p.depth - 0.6) / 0.4) : 1}
                transform={`translate(${p.px} ${p.py}) rotate(${p.rot}) scale(${p.grow} ${sy * p.grow})`}
              />
            );
          })}
        </svg>
      </AbsoluteFill>
      {mode !== "rain" && layer !== "front" && <Sfx name="pop" at={delay} volume={0.75} enabled={sound} />}
    </>
  );
}

/** The confetti over a word that pops at the same moment. */
function ConfettiDemo(props: ConfettiProps) {
  const frame = useCurrentFrame();
  const { box, width: W, height: H, fps, ut, palette, font } = useClapy();
  const word = "¡Logrado!";
  const fs = Math.min(150 * ut, (box.width * 0.82) / (word.length * 0.66));
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height * 0.5;
  const at = props.mode === "rain" ? 0 : props.delay;
  const punch = pop(frame, fps, at, { damping: 10, stiffness: 200 });
  const bx = props.mode === "burst" ? cx / W : props.x;
  // The popper sits just under the word, so the pieces shoot up past it.
  const by = props.mode === "burst" ? (cy + fs * 0.95) / H : props.y;
  return (
    <AbsoluteFill>
      <Confetti {...props} x={bx} y={by} layer="back" />
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          transform: `translate(-50%, -50%) scale(${punch}) rotate(${(1 - punch) * -8}deg)`,
          fontFamily: font.display,
          fontWeight: 800,
          fontSize: fs,
          lineHeight: 1,
          whiteSpace: "nowrap",
          color: palette.ink,
          letterSpacing: "-0.02em",
        }}
      >
        {word}
      </div>
      <Confetti {...props} x={bx} y={by} layer="front" />
    </AbsoluteFill>
  );
}

export const confettiEntry = defineEntry<ConfettiProps>({
  id: "mg-confetti",
  category: "motion",
  title: "Confeti binario",
  description:
    "Confeti de cuadrados y tiras que sale disparado, frena en el aire y cae girando en 3D, con un «pop» al estallar. Tres modos: estallido, cañones desde las esquinas o lluvia sin fin.",
  component: ConfettiDemo,
  defaultProps: { mode: "burst", count: 160, delay: 8, x: 0.5, y: 0.5, power: 1, layer: "all", seed: 7, sound: true },
  propsDoc: {
    mode: "«burst»: desde un punto; «cannons»: desde las dos esquinas de abajo; «rain»: cae sin fin.",
    count: "Cantidad de papelitos, de 20 a 300.",
    delay: "Cuadro del estallido (en burst y cannons).",
    x: "Punto del estallido, de 0 (izquierda) a 1 (derecha). En la demo se centra en el área segura.",
    y: "Punto del estallido, de 0 (arriba) a 1 (abajo). En la demo se centra en el área segura.",
    power: "Fuerza del disparo (1 = normal; 1,4 = llega más lejos).",
    layer:
      "Qué papelitos dibuja: «all» todos; «back» los de atrás; «front» los de adelante. Para meter un texto en el medio, poné uno «back», el texto y otro «front» (la demo ya lo hace).",
    seed: "Semilla: cambiala para otra tanda de papelitos.",
    sound: "Si suena un «pop» al estallar.",
  },
  durationInFrames: 120,
  stillFrame: 22,
  palette: "lima-negro",
  sounds: ["pop"],
  tags: ["confeti", "festejo", "logro", "partículas", "celebración"],
  tips: [
    "Para un logro, un número récord o el cierre de un video; con mode «cannons» se siente más grande.",
    "En las paletas de dos colores el reverso de los cuadrados se dibuja hueco: se lee binario.",
    "Con mode «rain» y count 60 sirve de fondo festivo que no termina nunca.",
  ],
});
