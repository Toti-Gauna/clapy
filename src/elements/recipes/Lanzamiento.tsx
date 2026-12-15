import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress } from "../../system";
import { GradientMesh, gradientMeshEntry } from "../backgrounds/GradientMesh";
import { DeviceLaptop, deviceLaptopEntry } from "../frames/DeviceLaptop";
import { Countdown, countdownEntry } from "../intros/Countdown";
import { Confetti, confettiEntry } from "../motion/Confetti";
import { CounterRing, counterRingEntry } from "../motion/CounterRing";
import { EndCard, endCardEntry } from "../outros/EndCard";
import { StatPills, statPillEntry } from "../overlays/StatPill";
import { pixelPortalEntry } from "../transitions/PixelPortal";
import { shutterEntry } from "../transitions/Shutter";
import { shapeWipeEntry } from "../transitions/ShapeWipe";
import { MusicBed, Paper, Reel, reelLength, reelTimeline, soundsOf, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type LanzamientoProps = {
  product: string;
  tagline: string;
  /** Percentage of the counter ring. */
  value: number;
  valueLabel: string;
  cta: string;
  music: boolean;
  sound: boolean;
};

const CUTS: Cut[] = [
  { d: 120, next: TR.shutter },
  { d: 165, next: TR.shape },
  { d: 140, next: TR.portal },
  { d: 165 },
];

function Demo({ tagline, sound }: { tagline: string; sound: boolean }) {
  const frame = useCurrentFrame();
  return (
    <Paper>
      <DeviceLaptop kicker="Nuevo" title={tagline} sound={sound}>
        <FakeScreen scroll={progress(frame, 70, 70, EASE.inOut) * 0.3} />
      </DeviceLaptop>
    </Paper>
  );
}

function Numbers({ value, label, sound }: { value: number; label: string; sound: boolean }) {
  return (
    <AbsoluteFill>
      <GradientMesh intensity={0.8} speed={1} swirl={0.5} grain={0.07} seed={2} />
      <CounterRing value={value} duration={60} delay={8} size={520} label={label} suffix="%" ticks={60} x={0.5} y={0.46} sound={sound} />
      <StatPills
        stats={[
          { value: "4K", label: "y vertical", trend: "none" },
          { value: "12", label: "formatos", trend: "up" },
        ]}
        position="bottom-left"
        every={12}
        sound={sound}
      />
    </AbsoluteFill>
  );
}

/**
 * A product launch: a countdown, the product on a laptop with a headline, a counter ring over a
 * color mesh with stats, and an end card with a button and confetti.
 */
export function Lanzamiento({ product, tagline, value, valueLabel, cta, music, sound }: LanzamientoProps) {
  return (
    <AbsoluteFill>
      <Reel
        cuts={CUTS}
        sound={sound}
        scenes={[
          <Paper key="countdown">
            <Countdown from={3} title={product} subtitle="Lanzamiento" sound={sound} />
          </Paper>,
          <Demo key="demo" tagline={tagline} sound={sound} />,
          <Numbers key="numbers" value={value} label={valueLabel} sound={sound} />,
          <Paper key="end">
            <EndCard title="Disponible hoy" kicker={product} cta={cta} ctaDone="¡Listo!" slots={["Mirá la demo", "Leé la guía"]} sound={sound} />
            <Confetti mode="cannons" count={150} delay={70} x={0.5} y={0.5} power={1} layer="all" seed={9} sound={sound} />
          </Paper>,
        ]}
      />
      <MusicBed enabled={music} />
    </AbsoluteFill>
  );
}

export const lanzamientoEntry = defineEntry<LanzamientoProps>({
  id: "recipe-lanzamiento",
  category: "recipes",
  title: "Lanzamiento de producto",
  description:
    "El anuncio de un producto en 18 segundos: cuenta regresiva, el producto en una notebook con titular, un anillo con porcentaje sobre una malla de color y la placa final con botón y confeti.",
  component: Lanzamiento,
  defaultProps: {
    product: "Clapy 2.0",
    tagline: "Tus videos, listos en una tarde",
    value: 80,
    valueLabel: "Menos tiempo de edición",
    cta: "Probalo gratis",
    music: true,
    sound: true,
  },
  propsDoc: {
    product: "Nombre del producto: aparece después de la cuenta y en la placa final.",
    tagline: "Titular arriba de la notebook.",
    value: "Porcentaje del anillo (0 a 100).",
    valueLabel: "Texto debajo del porcentaje.",
    cta: "Texto del botón de la placa final.",
    music: "Si suena la música de fondo.",
    sound: "Si suenan los efectos.",
  },
  durationInFrames: reelLength(CUTS),
  stillFrame: 210,
  timeline: reelTimeline(CUTS),
  palette: "aura",
  sounds: soundsOf(
    countdownEntry,
    shutterEntry,
    deviceLaptopEntry,
    shapeWipeEntry,
    gradientMeshEntry,
    counterRingEntry,
    statPillEntry,
    pixelPortalEntry,
    endCardEntry,
    confettiEntry,
  ),
  tags: ["receta", "lanzamiento", "producto", "anuncio", "cuenta regresiva", "notebook"],
  tips: [
    "Reemplazá `FakeScreen` por una grabación de tu producto (`OffthreadVideo`).",
    "Con paletas de varios colores (aura, neón, cinética) la malla de color luce más; con dúos queda sobria.",
    "Para un teaser más corto, sacá la escena del anillo y uní la notebook con la placa final.",
  ],
});
