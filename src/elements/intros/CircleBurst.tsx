import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, mix, onColor, progress, Sfx, useClapy } from "../../system";
import { capTopOf, fitBlock, fontCss, letters, wobble } from "./_shared";

export type CircleBurstProps = {
  title: string;
  subtitle: string;
  sound: boolean;
};

const BURST = 14;
const RINGS = 6;
const PARTICLES = 40;

/** A dot gathers, bursts into concentric rings and particles, and the title pops in over a disc. */
export function CircleBurst({ title, subtitle, sound }: CircleBurstProps) {
  const frame = useCurrentFrame();
  const { width, height, box, u, ut, palette: p, isPortrait, durationInFrames: D } = useClapy();
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const duo = p.kind === "duo";
  const diag = Math.hypot(width, height);
  const R = Math.min(box.width, box.height) * 0.3;
  const EXIT = D - 14;
  const exit = EASE.in(progress(frame, EXIT, 12, (x) => x));

  // The seed dot: pops, crouches, bursts.
  const seedIn = EASE.back(progress(frame, 0, 8, (x) => x));
  const crouch = EASE.inOut(progress(frame, 7, BURST - 7, (x) => x));
  const seedR = 26 * u * seedIn * mix(1, 0.6, crouch);
  // The disc behind the title grows out of the burst, with overshoot.
  const discP = EASE.back(progress(frame, BURST, 16, (x) => x));
  const discR = R * discP * (1 - exit) + wobble(frame - BURST - 16, 0.03, 3, 1) * R;
  const discColor = duo ? p.ink : accentAt(p, 0);
  const onDisc = onColor(p, discColor);

  const { size, lines } = fitBlock(title, "display800", box.width * 0.84, box.height * 0.4, {
    max: 190 * u,
    lineHeight: 1.12,
    maxLines: isPortrait ? 3 : 2,
  });
  const capH = 0.75 * size;
  const gap = 0.37 * size;
  const subSize = Math.max(24 * ut, Math.min(size * 0.22, 40 * ut));
  const blockH = lines.length * capH + (lines.length - 1) * gap;
  const top = cy - blockH / 2;
  const titleAt = BURST + 5;

  // Title rendered as letters that pop with EASE.back, drawn twice: ink outside the disc, on-disc color inside it.
  let idx = 0;
  const titleLayer = (color: string, clip?: string) => {
    idx = 0;
    return (
      <AbsoluteFill style={{ clipPath: clip }}>
        {lines.map((line, li) => (
          <div
            key={li}
            style={{
              ...fontCss("display800", size),
              position: "absolute",
              left: cx,
              top: top + li * (capH + gap) - capTopOf("display800", size),
              transform: "translateX(-50%)",
              display: "flex",
              color,
            }}
          >
            {letters(line).map((ch, k) => {
              const i = idx++;
              const pp = progress(frame, titleAt + i * 1.3, 10, (x) => x);
              const s = EASE.back(pp) * (1 - EASE.in(progress(frame, EXIT + i * 0.4, 8, (x) => x)));
              return (
                <span key={k} style={{ display: "inline-block", transform: `scale(${s}) translateY(${(1 - EASE.out(pp)) * 0.3 * size}px)`, transformOrigin: "50% 70%" }}>
                  {ch}
                </span>
              );
            })}
          </div>
        ))}
      </AbsoluteFill>
    );
  };

  return (
    <AbsoluteFill style={{ backgroundColor: p.paper, overflow: "hidden" }}>
      <svg width={width} height={height} style={{ position: "absolute", inset: 0 }}>
        {/* Rings */}
        {Array.from({ length: RINGS }, (_, k) => {
          const start = BURST + k * 2.4;
          const rp = progress(frame, start, 24 + k * 2, (x) => x);
          if (rp <= 0 || rp >= 1) return null;
          const r = mix(R * 0.15, diag * (0.32 + k * 0.07), EASE.out(rp));
          const w = mix(30, 2, EASE.out(rp)) * u * (k % 2 ? 0.7 : 1);
          const color = duo ? p.ink : accentAt(p, k + 1);
          return <circle key={k} cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={w} opacity={1 - EASE.in(rp)} />;
        })}
        {/* Particles */}
        {Array.from({ length: PARTICLES }, (_, k) => {
          const a = (k / PARTICLES) * Math.PI * 2 + random(`ba${k}`) * 0.3;
          const far = diag * (0.18 + random(`bd${k}`) * 0.36);
          const pp = progress(frame, BURST + random(`bt${k}`) * 3, 22 + random(`bl${k}`) * 10, (x) => x);
          if (pp <= 0 || pp >= 1) return null;
          const d = mix(R * 0.3, far, EASE.out(pp));
          const r = (4 + random(`br${k}`) * 9) * u * (1 - pp * 0.8);
          const color = duo ? p.ink : accentAt(p, k);
          return <circle key={`p${k}`} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={r} fill={color} />;
        })}
        {/* Dashed orbit ring around the disc (slow constant spin) */}
        {discR > 1 && (
          <circle
            cx={cx}
            cy={cy}
            r={discR * 1.16}
            fill="none"
            stroke={alpha(p.ink, 0.55)}
            strokeWidth={3 * u}
            strokeDasharray={`${6 * u} ${16 * u}`}
            transform={`rotate(${frame * 1.2} ${cx} ${cy})`}
            opacity={progress(frame, BURST + 8, 10)}
          />
        )}
        {/* Seed dot and disc */}
        {frame < BURST + 2 && seedR > 0 && <circle cx={cx} cy={cy} r={seedR} fill={discColor} />}
        {discR > 0.5 && <circle cx={cx} cy={cy} r={discR} fill={discColor} />}
      </svg>

      {titleLayer(p.ink)}
      {discR > 0.5 && titleLayer(onDisc, `circle(${discR}px at ${cx}px ${cy}px)`)}

      {subtitle && (
        <div
          style={{
            ...fontCss("mono700", subSize, 0.24),
            position: "absolute",
            left: cx,
            top: top + blockH + Math.max(subSize * 1.3, R - blockH / 2 + subSize * 1.6),
            transform: `translate(-50%, ${(1 - EASE.out(progress(frame, titleAt + 10, 12, (x) => x))) * 18 * u}px)`,
            paddingLeft: "0.24em",
            color: p.ink,
            opacity: progress(frame, titleAt + 10, 8) * (1 - exit),
          }}
        >
          {subtitle.toUpperCase()}
        </div>
      )}

      <Sfx name="pop" at={1} volume={0.5} enabled={sound} />
      <Sfx name="swish-up" at={BURST - 12} volume={0.3} enabled={sound} />
      <Sfx name="impact" at={BURST} volume={0.6} enabled={sound} />
      <Sfx name="sparkle" at={BURST + 1} volume={0.45} enabled={sound} />
      <Sfx name="pop" at={titleAt + 2} volume={0.45} enabled={sound} />
      <Sfx name="whoosh-reverse" at={EXIT - 8} volume={0.35} enabled={sound} />
    </AbsoluteFill>
  );
}

export const circleBurstEntry = defineEntry<CircleBurstProps>({
  id: "intro-circle-burst",
  category: "intros",
  title: "Estallido de círculos",
  description:
    "Un punto se junta y estalla en anillos concéntricos escalonados y partículas; un disco crece detrás y el título salta letra por letra con rebote, invirtiendo el color sobre el disco.",
  component: CircleBurst,
  defaultProps: { title: "¡Bienvenidos!", subtitle: "Temporada 2 · Episodio 1", sound: true },
  propsDoc: {
    title: "Título que salta letra por letra (una a tres líneas).",
    subtitle: "Línea en mono debajo del disco. Vacío para no mostrarla.",
    sound: "Si suenan el punto, el estallido, las chispas y la salida.",
  },
  durationInFrames: 105,
  stillFrame: 56,
  palette: "aura",
  sounds: ["pop", "swish-up", "impact", "sparkle", "whoosh-reverse"],
  tags: ["intro", "círculos", "estallido", "partículas", "anillos", "festejo"],
  tips: [
    "Buena para festejos, anuncios y bienvenidas. En paletas multicolor cada anillo y partícula toma un acento.",
    "La parte del título que cae sobre el disco cambia de color sola, así se lee en cualquier paleta.",
  ],
});
