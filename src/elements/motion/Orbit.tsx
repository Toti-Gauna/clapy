import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, pop, progress, useClapy } from "../../system";
import { Caption, clamp, mod } from "./_shared";

export type OrbitProps = {
  /** Radius of the outer orbit, in u. */
  size: number;
  /** Number of orbits (1 to 5). */
  rings: number;
  /** Dots on each orbit (1 to 4). */
  dots: number;
  /** 0 = flat circles; toward 1 the orbits tilt into ellipses, like an atom. */
  tilt: number;
  /** Frames for a full cycle: every dot comes back to its place, so it loops seamlessly. */
  loop: number;
  /** Solid core with a pulse in the center. */
  core: boolean;
};

/**
 * Dots orbiting a center on tilted orbits, each with a tapering trail. Inner orbits turn faster
 * (in whole turns per cycle, so the loop is seamless) and alternate direction; dots behind the
 * core pass behind it. The orbits draw in with a stagger at the start.
 */
export function Orbit({ size = 380, rings = 3, dots = 2, tilt = 0.55, loop = 120, core = true }: Partial<OrbitProps>) {
  const frame = useCurrentFrame();
  const { u, fps, palette, box } = useClapy();
  const duo = palette.kind === "duo";
  const R = Math.max(40, size) * u;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const n = clamp(Math.round(rings), 1, 5);
  const m = clamp(Math.round(dots), 1, 4);
  const squash = 1 - clamp(tilt, 0, 0.95) * 0.72;
  const L = Math.max(30, Math.round(loop));
  const cycle = frame / L;
  const back: ReactNode[] = [];
  const front: ReactNode[] = [];

  for (let i = 0; i < n; i++) {
    const r = R * (n === 1 ? 1 : 0.44 + (0.56 * i) / (n - 1));
    const plane = -24 + (i * 180) / n;
    const enter = progress(frame, 4 + i * 5, 24, EASE.back);
    const ringColor = duo ? palette.ink : accentAt(palette, i);
    const dotColor = duo ? palette.ink : accentAt(palette, i + 2);
    const ry = r * squash;
    const g = `translate(${cx} ${cy}) rotate(${plane}) scale(${0.6 + 0.4 * enter})`;
    const ringStyle = {
      fill: "none",
      stroke: ringColor,
      strokeWidth: 2.2 * u,
      opacity: 0.42 * enter,
      strokeDasharray: i % 2 === 1 ? `${2 * u} ${9 * u}` : undefined,
      strokeLinecap: "round" as const,
    };
    back.push(<path key={`rb${i}`} d={`M ${-r} 0 A ${r} ${ry} 0 0 0 ${r} 0`} transform={g} {...ringStyle} />);
    front.push(<path key={`rf${i}`} d={`M ${r} 0 A ${r} ${ry} 0 0 0 ${-r} 0`} transform={g} {...ringStyle} />);

    const dir = i % 2 === 0 ? 1 : -1;
    const turns = (n - i) * dir;
    const dotsIn = progress(frame, 14 + i * 5, 16, EASE.out);
    const rad = (plane * Math.PI) / 180;
    const place = (th: number) => {
      const lx = r * Math.cos(th);
      const ly = ry * Math.sin(th);
      const s = 0.6 + 0.4 * enter;
      return [cx + (lx * Math.cos(rad) - ly * Math.sin(rad)) * s, cy + (lx * Math.sin(rad) + ly * Math.cos(rad)) * s] as const;
    };
    for (let j = 0; j < m; j++) {
      const th = Math.PI * 2 * (j / m + turns * cycle) + i * 0.9;
      const depth = Math.sin(th);
      const dotR = (10 + 3 * i) * u * (1 + 0.25 * tilt * depth) * dotsIn;
      if (dotR <= 0.2) continue;
      const target = depth >= 0 || tilt === 0 ? front : back;
      const fade = tilt === 0 ? 1 : 0.62 + 0.38 * ((depth + 1) / 2);
      // Trail: five segments that thin out and fade behind the dot.
      const step = 0.1 * Math.sign(turns);
      for (let k = 0; k < 5; k++) {
        const [x1, y1] = place(th - step * k);
        const [x2, y2] = place(th - step * (k + 1.15));
        target.push(
          <line
            key={`t${i}-${j}-${k}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={dotColor}
            strokeWidth={dotR * 1.5 * (1 - k / 5.5)}
            strokeLinecap="round"
            opacity={0.32 * (1 - k / 5) * fade}
          />,
        );
      }
      const [px, py] = place(th);
      target.push(<circle key={`d${i}-${j}`} cx={px} cy={py} r={dotR} fill={dotColor} opacity={fade} />);
    }
  }

  const coreR = R * 0.15 * pop(frame, fps, 2, { damping: 11 });
  const pulseP = mod(frame, L / 2) / (L / 2);
  const coreColor = duo ? palette.ink : accentAt(palette, 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {back}
        {core && coreR > 0.2 && (
          <>
            <circle
              cx={cx}
              cy={cy}
              r={coreR * (1 + 1.3 * EASE.out(pulseP))}
              fill="none"
              stroke={coreColor}
              strokeWidth={3 * u}
              opacity={(1 - pulseP) * 0.6}
            />
            <circle cx={cx} cy={cy} r={coreR} fill={coreColor} />
          </>
        )}
        {front}
      </svg>
    </AbsoluteFill>
  );
}

function OrbitDemo(props: OrbitProps) {
  const frame = useCurrentFrame();
  const { box, u, vmin, isPortrait } = useClapy();
  const fit = (Math.min(box.width, box.height) * (isPortrait ? 0.44 : 0.4)) / u;
  const dots = ".".repeat(1 + (Math.floor(frame / 10) % 3));
  return (
    <AbsoluteFill>
      <Orbit {...props} size={Math.min(props.size, fit)} />
      <div
        style={{
          position: "absolute",
          left: box.x,
          width: box.width,
          top: box.y + box.height / 2 + Math.min(props.size * u, fit * u) + vmin * 0.06,
          display: "flex",
          justifyContent: "center",
          opacity: progress(frame, 20, 16, EASE.out),
        }}
      >
        <div style={{ width: 230 * u, display: "flex" }}>
          <Caption size={22}>{`Cargando${dots}`}</Caption>
        </div>
      </div>
    </AbsoluteFill>
  );
}

export const orbitEntry = defineEntry<OrbitProps>({
  id: "mg-orbit",
  category: "motion",
  title: "Órbitas",
  description:
    "Puntos que orbitan un centro en órbitas inclinadas, con estela, como un átomo. Sirve de loader o de fondo para un logo, y hace loop perfecto.",
  component: OrbitDemo,
  defaultProps: { size: 380, rings: 3, dots: 2, tilt: 0.55, loop: 120, core: true },
  propsDoc: {
    size: "Radio de la órbita exterior, en unidades u.",
    rings: "Cantidad de órbitas, de 1 a 5.",
    dots: "Puntos por órbita, de 1 a 4.",
    tilt: "Inclinación: 0 = círculos planos; cerca de 1, elipses como un átomo.",
    loop: "Cuadros de un ciclo completo (hace loop perfecto en ese largo).",
    core: "Muestra el núcleo sólido con un pulso.",
  },
  durationInFrames: 120,
  stillFrame: 70,
  palette: "menta-tinta",
  tags: ["órbita", "loader", "átomo", "carga", "logo", "loop"],
  tips: [
    "Poné un logo o una inicial en el centro con core en false: las órbitas lo enmarcan.",
    "Para un loader que no canse, usá loop de 90 a 150 cuadros.",
    "Con tilt 0 queda más gráfico y plano; con 0,6, más tecnológico.",
  ],
});
