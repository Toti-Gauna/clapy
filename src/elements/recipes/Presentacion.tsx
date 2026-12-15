import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FakeCamera, FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress } from "../../system";
import { ScreenLetterbox, screenLetterboxEntry } from "../frames/ScreenLetterbox";
import { KineticGate, kineticGateEntry } from "../intros/KineticGate";
import { Signature, signatureEntry } from "../outros/Signature";
import { LowerThird, lowerThirdEntry } from "../overlays/LowerThird";
import { circleIrisEntry } from "../transitions/CircleIris";
import { pixelPortalEntry } from "../transitions/PixelPortal";
import { stripesEntry } from "../transitions/Stripes";
import { Flip, MusicBed, Reel, reelLength, reelTimeline, soundsOf, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type PresentacionProps = {
  name: string;
  role: string;
  monogram: string;
  /** Text of the toast over the screen recording. */
  screenTitle: string;
  music: boolean;
  sound: boolean;
};

const CUTS: Cut[] = [
  { d: 135, next: TR.portal },
  { d: 165, next: TR.stripes },
  { d: 180, next: TR.iris },
  { d: 150 },
];

function Camera({ name, role, sound }: { name: string; role: string; sound: boolean }) {
  return (
    <AbsoluteFill>
      <FakeCamera />
      <Sequence from={14} durationInFrames={140} layout="none">
        <LowerThird name={name} role={role} style="solido" sound={sound} />
      </Sequence>
    </AbsoluteFill>
  );
}

function Screen({ title, sound }: { title: string; sound: boolean }) {
  const frame = useCurrentFrame();
  return (
    <Flip>
      <ScreenLetterbox
        cropTop={0.112}
        cropBottom={0.062}
        title={title}
        bandStyle="plain"
        aspect={16 / 9}
        intro
        titleAt={40}
        titleHold={100}
        sound={sound}
      >
        <FakeScreen scroll={progress(frame, 50, 100, EASE.inOut) * 0.35} />
      </ScreenLetterbox>
    </Flip>
  );
}

/**
 * A personal presentation, like a portfolio video: the kinetic name intro, the camera with a lower
 * third, the screen recording cropped with a toast and the closing signature.
 */
export function Presentacion({ name, role, monogram, screenTitle, music, sound }: PresentacionProps) {
  return (
    <AbsoluteFill>
      <Reel
        cuts={CUTS}
        sound={sound}
        scenes={[
          <KineticGate key="intro" name={name} subtitle={role} monogram={monogram} speed={1} sound={sound} />,
          <Camera key="camera" name={name} role={role} sound={sound} />,
          <Screen key="screen" title={screenTitle} sound={sound} />,
          <Signature key="outro" name={name} subtitle={role} monogram={monogram} sound={sound} />,
        ]}
      />
      <MusicBed enabled={music} />
    </AbsoluteFill>
  );
}

export const presentacionEntry = defineEntry<PresentacionProps>({
  id: "recipe-presentacion",
  category: "recipes",
  title: "Presentación personal",
  description:
    "Un video de presentación completo, como el de un portfolio: intro con tu nombre, tu cámara con lower third, una grabación de pantalla recortada con un aviso y la firma de cierre, con transiciones y música.",
  component: Presentacion,
  defaultProps: {
    name: "Martina Sol",
    role: "Directora creativa",
    monogram: "MS",
    screenTitle: "Mirá cómo se arma en dos minutos",
    music: true,
    sound: true,
  },
  propsDoc: {
    name: "Tu nombre: aparece en la intro, en el lower third y en la firma.",
    role: "Tu rol o profesión, debajo del nombre.",
    monogram: "Iniciales que se dibujan en la intro y en la firma (letras de la A a la Z).",
    screenTitle: "Texto del aviso que aparece sobre la grabación de pantalla.",
    music: "Si suena la música de fondo (el ritmo de prueba; cambiala por la tuya en el código).",
    sound: "Si suenan los efectos de las transiciones y los elementos.",
  },
  durationInFrames: reelLength(CUTS),
  stillFrame: 200,
  timeline: reelTimeline(CUTS),
  palette: "amarillo-negro",
  sounds: soundsOf(
    kineticGateEntry,
    pixelPortalEntry,
    lowerThirdEntry,
    stripesEntry,
    screenLetterboxEntry,
    circleIrisEntry,
    signatureEntry,
  ),
  tags: ["receta", "presentación", "portfolio", "video completo", "cámara", "pantalla"],
  tips: [
    "Para tu video real, cambiá `FakeCamera` por `<OffthreadVideo src={staticFile(\"media/camara.mp4\")} />` y `FakeScreen` por tu grabación.",
    "Las escenas se superponen durante cada transición: la duración total es la suma de las escenas menos las transiciones.",
    "Probala en vertical: las mismas escenas se reacomodan solas para Reels y Shorts.",
  ],
});
