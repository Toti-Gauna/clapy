import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { defineEntry } from "../../registry/types";
import { accentAt, EASE, progress, Sfx, useClapy } from "../../system";
import { clamp, seg } from "./_shared";

export type CounterRingProps = {
  /** Final percentage, 0 to 100. */
  value: number;
  /** Frames the count takes. */
  duration: number;
  /** Frame where the count starts. */
  delay: number;
  /** Diameter of the ring, in u (the ticks go a little outside). */
  size: number;
  /** Small text under the number. */
  label: string;
  /** Text after the number. */
  suffix: string;
  /** Ticks around the ring (0 for none). */
  ticks: number;
  /** Center, 0 to 1 across the frame. */
  x: number;
  /** Center, 0 to 1 down the frame. */
  y: number;
  sound: boolean;
};

const COUNT = Easing.bezier(0.45, 0, 0.2, 1);

/**
 * A circular progress ring that counts from 0 to `value`: the arc runs around with a knob at its
 * head, the ticks it passes light up, and when it lands the number punches, a pulse runs out and
 * a "ding" plays.
 */
export function CounterRing({
  value = 87,
  duration = 66,
  delay = 10,
  size = 520,
  label = "Completado",
  suffix = "%",
  ticks = 60,
  x = 0.5,
  y = 0.5,
  sound = true,
}: Partial<CounterRingProps>) {
  const frame = useCurrentFrame();
  const { width: W, height: H, u, palette, font } = useClapy();
  const duo = palette.kind === "duo";
  const cx = W * x;
  const cy = H * y;
  const R = (Math.max(60, size) * u) / 2;
  const sw = R * 0.13;
  const v = clamp(value, 0, 100) / 100;
  const dur = Math.max(1, Math.round(duration));
  // Eases in, runs, and lands softly (EASE.out would crawl for too long near the end).
  const p = progress(frame, delay, dur, COUNT);
  const shown = p * v;
  const done = delay + dur;
  const arc = duo ? palette.ink : accentAt(palette, 0);
  const tickOn = duo ? palette.ink : accentAt(palette, 1);
  const C = 2 * Math.PI * R;
  const track = progress(frame, 0, 20, EASE.inOut);
  const pulse = progress(frame, done, 20, EASE.out);
  const up = progress(frame, done, 4, EASE.out);
  const down = progress(frame, done + 4, 14, EASE.inOut);
  const punch = 1 + 0.1 * (up - down);
  const sweep = (frame - done) / 16;
  const n = Math.max(0, Math.round(ticks));
  const head = -Math.PI / 2 + shown * Math.PI * 2;
  const digits = String(Math.round(shown * 100));
  const fs = R * 0.56 * (digits.length > 2 ? 0.84 : 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {Array.from({ length: n }, (_, i) => {
          const f = i / n;
          const a = -Math.PI / 2 + f * Math.PI * 2;
          const major = i % 5 === 0;
          const appear = progress(frame, i * 0.35, 10, EASE.out);
          const lit = f <= shown + 1e-6 && shown > 0;
          // Ticks the head just passed stick out, then settle.
          const kick = lit ? clamp(1 - (shown - f) / 0.05, 0, 1) : 0;
          const flash = frame >= done && v > 0 ? clamp(1 - Math.abs(sweep - f) * 7, 0, 1) : 0;
          const r0 = R + sw / 2 + 12 * u;
          const len = (major ? 30 : 16) * u * (1 + 0.8 * Math.max(kick, flash));
          const r1 = r0 + len * appear;
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * r0}
              y1={cy + Math.sin(a) * r0}
              x2={cx + Math.cos(a) * r1}
              y2={cy + Math.sin(a) * r1}
              stroke={lit ? tickOn : palette.ink}
              strokeWidth={(major ? 5 : 3.5) * u}
              opacity={lit ? 1 : 0.22}
            />
          );
        })}
        <circle
          cx={cx}
          cy={cy}
          r={R}
          fill="none"
          stroke={palette.ink}
          strokeOpacity={0.14}
          strokeWidth={sw}
          strokeDasharray={`${C * track} ${C}`}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {pulse > 0 && pulse < 1 ? (
          <circle cx={cx} cy={cy} r={R * (1 + 0.36 * pulse)} fill="none" stroke={arc} strokeWidth={sw * 0.5 * (1 - pulse)} />
        ) : null}
        {shown > 0.001 ? (
          <>
            <circle
              cx={cx}
              cy={cy}
              r={R}
              fill="none"
              stroke={arc}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeDasharray={`${C * shown} ${C}`}
              transform={`rotate(-90 ${cx} ${cy})`}
            />
            <circle cx={cx + Math.cos(head) * R} cy={cy + Math.sin(head) * R} r={sw * 0.72} fill={arc} />
            <circle cx={cx + Math.cos(head) * R} cy={cy + Math.sin(head) * R} r={sw * 0.28} fill={palette.paper} />
          </>
        ) : null}
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx,
          top: cy,
          transform: `translate(-50%, -50%) scale(${punch * (0.9 + 0.1 * seg(frame, 0, 14, EASE.out))})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          color: palette.ink,
          opacity: progress(frame, 2, 12, EASE.out),
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", fontFamily: font.display, fontWeight: 800, lineHeight: 1 }}>
          {digits.split("").map((ch, i) => (
            <span key={i} style={{ display: "inline-block", width: `${0.76}em`, textAlign: "center", fontSize: fs }}>
              {ch}
            </span>
          ))}
          {suffix ? (
            <span style={{ fontSize: fs * 0.42, marginTop: fs * 0.08, marginLeft: fs * 0.04, fontWeight: 700 }}>{suffix}</span>
          ) : null}
        </div>
        {label ? (
          <div
            style={{
              marginTop: R * 0.06,
              fontFamily: font.mono,
              fontWeight: 700,
              fontSize: R * 0.1,
              letterSpacing: "0.28em",
              marginRight: "-0.28em",
              textTransform: "uppercase",
              opacity: 0.72,
              whiteSpace: "nowrap",
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
      <Sfx name="ding" at={done} volume={0.6} enabled={sound} />
    </AbsoluteFill>
  );
}

function CounterRingDemo(props: CounterRingProps) {
  const { box, width: W, height: H, u } = useClapy();
  const fit = (Math.min(box.width, box.height) * 0.74) / 1.3 / u;
  return (
    <CounterRing
      {...props}
      size={Math.min(props.size, fit)}
      x={(box.x + box.width / 2) / W}
      y={(box.y + box.height / 2) / H}
    />
  );
}

export const counterRingEntry = defineEntry<CounterRingProps>({
  id: "mg-counter-ring",
  category: "motion",
  title: "Anillo con porcentaje",
  description:
    "Un anillo de progreso que cuenta de 0 al valor: el arco gira con una perilla en la punta, las marcas se encienden a su paso y al llegar el número rebota, sale un pulso y suena un «ding».",
  component: CounterRingDemo,
  defaultProps: {
    value: 87,
    duration: 66,
    delay: 10,
    size: 520,
    label: "Completado",
    suffix: "%",
    ticks: 60,
    x: 0.5,
    y: 0.5,
    sound: true,
  },
  propsDoc: {
    value: "Porcentaje final, de 0 a 100.",
    duration: "Cuadros que tarda en contar.",
    delay: "Cuadro en el que empieza a contar.",
    size: "Diámetro del anillo, en unidades u (las marcas salen un poco por fuera).",
    label: "Texto chico debajo del número (vacío para ninguno).",
    suffix: "Texto después del número, como «%» (vacío para ninguno).",
    ticks: "Cantidad de marcas alrededor (0 para ninguna).",
    x: "Centro horizontal, de 0 a 1 (en la demo se centra en el área segura).",
    y: "Centro vertical, de 0 a 1 (en la demo se centra en el área segura).",
    sound: "Si suena un «ding» cuando termina de contar.",
  },
  durationInFrames: 120,
  stillFrame: 90,
  palette: "blanco-negro",
  sounds: ["ding"],
  tags: ["progreso", "porcentaje", "contador", "dato", "anillo", "kpi"],
  tips: [
    "Para varios datos lado a lado, usá varios anillos con delay escalonado (cada 8–10 cuadros).",
    "Con value 100 y label «Listo» funciona como cierre de una carga.",
    "Dale al menos 45 cuadros de duration para que el número se pueda leer mientras sube.",
  ],
});
