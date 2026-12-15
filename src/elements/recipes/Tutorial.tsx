import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { EASE, progress } from "../../system";
import { BrowserWindow, browserWindowEntry } from "../frames/BrowserWindow";
import { EndCard, endCardEntry } from "../outros/EndCard";
import { Checklist, checklistEntry } from "../overlays/Checklist";
import { CursorClick, cursorClickEntry } from "../overlays/CursorClick";
import { ProgressBar, progressEntry } from "../overlays/Progress";
import { StackedTitle, stackedTitleEntry } from "../text/StackedTitle";
import { circleIrisEntry } from "../transitions/CircleIris";
import { pushBarEntry } from "../transitions/PushBar";
import { whipPanEntry } from "../transitions/WhipPan";
import { cutStarts, Flip, MusicBed, Paper, Reel, reelLength, reelTimeline, soundsOf, stackLines, type Cut } from "./_kit";
import { TR } from "./_transitions";

export type TutorialProps = {
  /** Titles of the two steps. */
  steps: string[];
  url: string;
  checklistTitle: string;
  checklist: string[];
  music: boolean;
  sound: boolean;
};

const CUTS: Cut[] = [
  { d: 90, next: TR.pushBar },
  { d: 170, next: TR.whip },
  { d: 90, next: TR.pushBar },
  { d: 150, next: TR.iris },
  { d: 150 },
];
const STARTS = cutStarts(CUTS);

function Browser({ url, sound }: { url: string; sound: boolean }) {
  const frame = useCurrentFrame();
  return (
    <Paper>
      <BrowserWindow url={url} float={1} sound={sound}>
        <FakeScreen scroll={progress(frame, 110, 40, EASE.inOut) * 0.25} />
      </BrowserWindow>
      <Sequence from={40} layout="none">
        <CursorClick
          targets={[
            { x: 0.34, y: 0.58, label: "Abrir" },
            { x: 0.62, y: 0.7, label: "" },
          ]}
          cursor="flecha"
          sound={sound}
        />
      </Sequence>
    </Paper>
  );
}

/**
 * A step-by-step tutorial: full-screen step titles, a browser window with clicks, a checklist over
 * the screen and an end card, with a chapter progress bar along the bottom.
 */
export function Tutorial({ steps, url, checklistTitle, checklist, music, sound }: TutorialProps) {
  const [first = "Paso uno", second = "Paso dos"] = steps;
  const barEnd = STARTS[4];
  return (
    <AbsoluteFill>
      <Reel
        cuts={CUTS}
        sound={sound}
        scenes={[
          <Paper key="step1">
            <StackedTitle lines={stackLines(first)} label="Paso" index="01" outline={1} align="left" sound={sound} />
          </Paper>,
          <Browser key="browser" url={url} sound={sound} />,
          <Flip key="step2">
            <Paper>
              <StackedTitle lines={stackLines(second)} label="Paso" index="02" outline={1} align="left" sound={sound} />
            </Paper>
          </Flip>,
          <AbsoluteFill key="checklist">
            <FakeScreen />
            <Checklist title={checklistTitle} items={checklist} every={18} sound={sound} />
          </AbsoluteFill>,
          <Paper key="end">
            <EndCard title="¡Listo!" kicker="Fin del tutorial" cta="Suscribite" ctaDone="Suscripto" slots={["Paso a paso", "Más tutoriales"]} sound={sound} />
          </Paper>,
        ]}
      />
      <Sequence durationInFrames={barEnd} layout="none">
        <ProgressBar
          chapters={[
            { title: first, at: 0 },
            { title: "Demo", at: STARTS[1] / 30 },
            { title: second, at: STARTS[2] / 30 },
            { title: checklistTitle, at: STARTS[3] / 30 },
          ]}
          position="bottom"
          label
          sound={false}
        />
      </Sequence>
      <MusicBed enabled={music} volume={0.16} />
    </AbsoluteFill>
  );
}

export const tutorialEntry = defineEntry<TutorialProps>({
  id: "recipe-tutorial",
  category: "recipes",
  title: "Tutorial paso a paso",
  description:
    "Un tutorial con capítulos: títulos de paso a pantalla completa, una ventana de navegador con clics, una checklist sobre la pantalla y la placa final, con una barra de progreso por capítulos abajo.",
  component: Tutorial,
  defaultProps: {
    steps: ["Abrí el proyecto", "Elegí el formato"],
    url: "clapy.dev/demo",
    checklistTitle: "Antes de exportar",
    checklist: ["Formato elegido", "Música al −14 LUFS", "Subtítulos revisados", "Render final"],
    music: true,
    sound: true,
  },
  propsDoc: {
    steps: "Títulos de los dos pasos (01 y 02); se reparten solos en dos o tres líneas.",
    url: "Dirección que se escribe en la ventana del navegador.",
    checklistTitle: "Título de la checklist.",
    checklist: "Ítems que se van tildando.",
    music: "Si suena la música de fondo (más baja, para que se escuche la voz).",
    sound: "Si suenan los efectos.",
  },
  durationInFrames: reelLength(CUTS),
  stillFrame: STARTS[1] + 95,
  timeline: reelTimeline(CUTS),
  palette: "azul-blanco",
  sounds: soundsOf(stackedTitleEntry, pushBarEntry, browserWindowEntry, cursorClickEntry, whipPanEntry, checklistEntry, circleIrisEntry, endCardEntry, progressEntry),
  tags: ["receta", "tutorial", "capítulos", "paso a paso", "navegador", "checklist"],
  tips: [
    "Cambiá `FakeScreen` por tu grabación de pantalla y ubicá los clics del cursor donde hacés clic de verdad.",
    "La barra de progreso calcula los capítulos con el inicio de cada escena: si cambiás duraciones, se acomoda sola.",
    "La música va más baja que en las otras recetas para dejar lugar a la voz.",
  ],
});
