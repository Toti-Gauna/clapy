import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, pop, progress, Sfx, useClapy } from "../../system";
import { clamp, polar } from "./_shared";

export type BurstProps = {
  /** Center, 0 to 1 across the frame. */
  x: number;
  /** Center, 0 to 1 down the frame. */
  y: number;
  /** Reach of the burst, in u. */
  size: number;
  /** Number of rays (6 to 24). */
  rays: number;
  /** Frame of the hit. */
  delay: number;
  /** Sound of the hit. */
  sfx: "hit" | "pop" | "impact";
  seed: number;
  sound: boolean;
};

const SHAPES = ["circle", "triangle", "square", "ring", "triangle", "circle", "square", "plus"] as const;

/**
 * A geometric burst for accents and beat hits: a core that swells and punches out into a ring,
 * a thinning shockwave, rays that shoot out and get eaten by their tails, and small shapes
 * (circles, triangles, squares, crosses) flying out with spin. About one second long.
 */
export function Burst({
  x = 0.5,
  y = 0.5,
  size = 420,
  rays = 14,
  delay = 0,
  sfx = "hit",
  seed = 1,
  sound = true,
}: Partial<BurstProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, fps, palette } = useClapy();
  const f = frame - delay;
  const visible = f >= -5 && f <= 34;
  const duo = palette.kind === "duo";
  const color = (i: number) => (duo ? palette.ink : accentAt(palette, i));
  const R = Math.max(40, size) * u;
  const cx = W * x;
  const cy = H * y;
  const key = `burst-${seed}`;
  const n = clamp(Math.round(rays), 4, 32);
  const turn = random(`${key}-turn`) * Math.PI * 2;

  // Core: anticipation (grows a little before the hit), then swells and punches out into a ring.
  const pre = progress(f, -5, 5, EASE.in);
  const swell = progress(f, 0, 8, EASE.out);
  const coreR = R * (0.08 * pre + 0.4 * swell);
  const hollow = progress(f, 0, 7, EASE.out);
  const coreW = coreR * (1 - hollow) * 2;

  // Shockwave ring: fast out, thins slowly.
  const wave = progress(f, 0, 22, EASE.out);
  const waveR = R * (0.3 + 0.88 * wave);
  const waveW = 26 * u * (1 - progress(f, 2, 22, EASE.out));

  // Dashed echo ring, a beat later.
  const echo = progress(f, 3, 22, EASE.out);
  const echoR = R * (0.4 + 0.75 * echo);
  const echoO = 1 - progress(f, 12, 12, EASE.in);

  return (
    <>
      {visible && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            {f >= 0 && waveW > 0.2 && (
              <circle cx={cx} cy={cy} r={waveR} fill="none" stroke={color(1)} strokeWidth={waveW} />
            )}
            {f >= 3 && echoO > 0 && (
              <circle
                cx={cx}
                cy={cy}
                r={echoR}
                fill="none"
                stroke={color(2)}
                strokeWidth={3 * u}
                strokeDasharray={`${4 * u} ${14 * u}`}
                strokeLinecap="round"
                opacity={echoO}
                transform={`rotate(${echo * 40} ${cx} ${cy})`}
              />
            )}
            {Array.from({ length: n }, (_, i) => {
              const long = i % 2 === 0;
              const a = turn + (i / n) * Math.PI * 2 + (random(`${key}-ray-${i}`) - 0.5) * 0.14;
              const reach = R * (long ? 1.18 : 0.86);
              const start = R * 0.44;
              const head = start + (reach - start) * progress(f, 0, 12, EASE.out);
              const tail = start + (reach - start) * progress(f, 6, 14, EASE.inOut);
              if (f < 0 || head - tail < 0.5) return null;
              const [x1, y1] = polar(cx, cy, tail, a);
              const [x2, y2] = polar(cx, cy, head, a);
              return (
                <line
                  key={`r${i}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={color(0)}
                  strokeWidth={(long ? 12 : 8) * u * (1 - 0.45 * progress(f, 4, 14, EASE.in))}
                  strokeLinecap="round"
                />
              );
            })}
            {Array.from({ length: 9 }, (_, i) => {
              const r = (name: string) => random(`${key}-shape-${i}-${name}`);
              const kind = SHAPES[i % SHAPES.length];
              const a = turn + ((i + 0.5) / 9) * Math.PI * 2 + (r("a") - 0.5) * 0.5;
              const start = 2 + Math.floor(r("d") * 3);
              const fly = progress(f, start, 24, EASE.out);
              const dist = R * (0.4 + (0.6 + 0.45 * r("r")) * fly);
              const s = (20 + 16 * r("s")) * u * pop(f, fps, start, { damping: 12 }) * (1 - progress(f, 16, 14, EASE.in));
              if (f < start || s <= 0.3) return null;
              const [px, py] = polar(cx, cy, dist, a);
              const rot = r("rot") * 180 + fly * (r("spin") - 0.5) * 480;
              const c = color(i + 3);
              const t = `translate(${px} ${py}) rotate(${rot})`;
              switch (kind) {
                case "circle":
                  return <circle key={`s${i}`} r={s * 0.5} fill={c} transform={t} />;
                case "ring":
                  return <circle key={`s${i}`} r={s * 0.5} fill="none" stroke={c} strokeWidth={s * 0.22} transform={t} />;
                case "square":
                  return <rect key={`s${i}`} x={-s / 2} y={-s / 2} width={s} height={s} fill={c} transform={t} />;
                case "plus":
                  return (
                    <path
                      key={`s${i}`}
                      d={`M ${-s / 2} 0 H ${s / 2} M 0 ${-s / 2} V ${s / 2}`}
                      stroke={c}
                      strokeWidth={s * 0.26}
                      transform={t}
                    />
                  );
                default:
                  return (
                    <path
                      key={`s${i}`}
                      d={`M 0 ${-s * 0.58} L ${s * 0.55} ${s * 0.42} L ${-s * 0.55} ${s * 0.42} Z`}
                      fill={c}
                      transform={t}
                    />
                  );
              }
            })}
            {coreR > 0.3 && coreW > 0.3 && (
              <circle cx={cx} cy={cy} r={Math.max(0.1, coreR - coreW / 4)} fill="none" stroke={color(0)} strokeWidth={coreW / 2} />
            )}
          </svg>
        </AbsoluteFill>
      )}
      <Sfx name={sfx} at={delay} volume={0.7} enabled={sound} />
    </>
  );
}

/** Three hits at different places and sizes, with a word that punches on the first one. */
function BurstDemo(props: BurstProps) {
  const frame = useCurrentFrame();
  const { fps, box, width: W, height: H, ut, palette, font, isPortrait } = useClapy();
  const cx = (box.x + box.width / 2) / W;
  const cy = (box.y + box.height / 2) / H;
  const first = props.delay;
  const punch = pop(frame, fps, first, { damping: 9, stiffness: 220 });
  const hit2 = first + 30;
  const hit3 = first + 46;
  const nudge = pop(frame, fps, hit2, { damping: 10 }) - pop(frame, fps, hit2 + 4, { damping: 10 });
  const side = isPortrait ? 0.2 : 0.3;
  return (
    <AbsoluteFill>
      <Burst {...props} x={cx} y={cy} />
      <Burst {...props} x={cx - side * (isPortrait ? 1.1 : 1)} y={cy - (isPortrait ? 0.2 : 0.22)} size={props.size * 0.55} rays={10} delay={hit2} seed={props.seed + 1} sfx="pop" />
      <Burst {...props} x={cx + side * (isPortrait ? 1.1 : 1)} y={cy + (isPortrait ? 0.2 : 0.24)} size={props.size * 0.62} rays={8} delay={hit3} seed={props.seed + 2} sfx="pop" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            position: "absolute",
            left: cx * W,
            top: cy * H,
            transform: `translate(-50%, -50%) scale(${punch * (1 + 0.06 * nudge)}) rotate(${(1 - punch) * -12}deg)`,
            fontFamily: font.condensed,
            fontSize: 210 * ut,
            lineHeight: 1,
            color: palette.ink,
            letterSpacing: "0.02em",
          }}
        >
          ¡PUM!
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}

export const burstEntry = defineEntry<BurstProps>({
  id: "mg-burst",
  category: "motion",
  title: "Estallido",
  description:
    "Un estallido geométrico (rayos, onda, círculos, triángulos y cuadrados) que sale de un punto. Para acentos, golpes de ritmo y para remarcar una palabra o un número.",
  component: BurstDemo,
  defaultProps: { x: 0.5, y: 0.5, size: 420, rays: 14, delay: 6, sfx: "hit", seed: 1, sound: true },
  propsDoc: {
    x: "Centro horizontal, de 0 (izquierda) a 1 (derecha).",
    y: "Centro vertical, de 0 (arriba) a 1 (abajo).",
    size: "Alcance del estallido, en unidades u.",
    rays: "Cantidad de rayos, de 6 a 24.",
    delay: "Cuadro del golpe (el estallido dura un segundo).",
    sfx: "Sonido del golpe: hit, pop o impact.",
    seed: "Semilla: cambia el giro y las formas que salen.",
    sound: "Si suena el golpe.",
  },
  durationInFrames: 90,
  stillFrame: 11,
  palette: "rosa-negro",
  sounds: ["hit", "pop"],
  tags: ["estallido", "burst", "golpe", "acento", "beat", "formas"],
  tips: [
    "Ponelo detrás de una palabra o un número justo cuando aparece: le da peso al momento.",
    "Sincronizá delay con los golpes de la música; varios chicos seguidos funcionan mejor que uno enorme.",
    "Con sfx «pop» queda más liviano; con «impact», más dramático.",
  ],
});
