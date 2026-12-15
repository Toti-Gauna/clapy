import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FakeScreen } from "../../demo";
import { defineEntry } from "../../registry/types";
import { accentAt, alpha, EASE, onColor, pop, progress, Sfx, useClapy } from "../../system";
import { fontSpec, useFontsReady } from "../text/_shared";
import { DrawIcon, LINE, wrapText, type IconName } from "./_shared";

export type ToastItem = {
  icon: IconName;
  title: string;
  /** Second line (empty for a title-only toast). */
  body: string;
};

export type ToastProps = {
  toasts: ToastItem[];
  position: "bottom-center" | "top-right";
  /** Frames between one toast and the next. */
  every: number;
  /** Frames each toast stays before leaving. */
  hold: number;
  sound: boolean;
};

const MAX_VISIBLE = 3;
const TITLE = fontSpec("ui", false, { weight: 800, tracking: -0.015 });
const BODY = fontSpec("ui", false, { weight: 400, tracking: 0 });

/** App-like notification toasts: they slide in, stack (up to 3) and leave on their own. */
export function Toast({ toasts, position, every, hold, sound }: ToastProps) {
  const frame = useCurrentFrame();
  const { fps, u, ut, safe, box, palette, font, durationInFrames, isPortrait, isSquare } = useClapy();
  const ready = useFontsReady();
  const list = (toasts ?? []).filter((t) => t && (t.title || t.body));
  const n = list.length;
  const bottom = position !== "top-right";
  const gap = 16 * u;
  const titleSize = 30 * ut;
  const bodySize = 24 * ut;
  const iconBox = 58 * ut;
  const padY = 20 * ut;
  const padL = 22 * ut;
  const padR = 30 * ut;
  const iconGap = 20 * ut;
  const chrome = padL + iconBox + iconGap + padR;
  const maxW = bottom
    ? Math.min(box.width * (isPortrait ? 1 : isSquare ? 0.9 : 0.6), 900 * ut)
    : Math.min(box.width * (isPortrait ? 0.86 : isSquare ? 0.7 : 0.4), 680 * ut);
  // Titles and bodies wrap to two lines at most; every toast in the stack shares one width.
  const texts = list.map((t) => ({
    title: wrapText(t.title, TITLE, titleSize, maxW - chrome, ready, 2),
    body: wrapText(t.body, BODY, bodySize, maxW - chrome, ready, 2),
  }));
  const width = Math.min(maxW, Math.max(380 * ut, ...texts.map((t) => Math.max(t.title.width, t.body.width) + chrome + 4)));
  const heights = texts.map(
    (t) => padY * 2 + Math.max(iconBox, t.title.lines.length * titleSize * 1.25 + t.body.lines.length * bodySize * 1.4),
  );

  // Timeline: each toast enters `every` frames after the previous one; the 4th pushes out the 1st.
  const enterAt = list.map((_, i) => 6 + i * Math.max(1, every));
  const leaveAt = list.map((_, i) => {
    let t = enterAt[i] + Math.max(10, hold);
    if (i + MAX_VISIBLE < n) t = Math.min(t, enterAt[i + MAX_VISIBLE]);
    return Math.min(t, durationInFrames - 14 - (n - 1 - i) * 3);
  });
  const enter = (i: number) => pop(frame, fps, enterAt[i], { damping: 15, stiffness: 160, mass: 0.8 });
  const leave = (i: number) => progress(frame, leaveAt[i], 12, EASE.in);

  return (
    <AbsoluteFill>
      {list.map((t, i) => {
        if (frame < enterAt[i] - 1 || frame > leaveAt[i] + 13) return null;
        const e = enter(i);
        const l = leave(i);
        // Newer toasts push this one away from the edge.
        let shift = 0;
        for (let j = i + 1; j < n; j++) {
          if (frame >= enterAt[j] - 1 && frame <= leaveAt[j] + 13) shift += (heights[j] + gap) * Math.min(1, enter(j)) * (1 - leave(j));
        }
        const iconBg = palette.kind === "duo" ? palette.paper : accentAt(palette, i);
        const draw = progress(frame, enterAt[i] + 5, 16, EASE.out);
        const timer = 1 - progress(frame, enterAt[i] + 8, Math.max(1, leaveAt[i] - enterAt[i] - 8), EASE.linear);
        const slide = bottom
          ? `translateY(${(1 - e) * (heights[i] + 60 * u) - l * 24 * u}px)`
          : `translateX(${(1 - e) * (width * 0.7) + l * width * 0.4}px)`;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width,
              height: heights[i],
              ...(bottom
                ? { left: box.x + (box.width - width) / 2, bottom: safe.bottom + (isPortrait ? 34 * u : 10 * u) + shift }
                : { right: safe.right, top: safe.top + shift }),
              transform: `${slide} scale(${(0.9 + 0.1 * Math.min(1, e)) * (1 - 0.06 * l)})`,
              opacity: Math.min(1, e * 2.5) * (1 - l),
              borderRadius: 26 * ut,
              backgroundColor: palette.ink,
              color: palette.paper,
              display: "flex",
              alignItems: "center",
              gap: iconGap,
              padding: `0 ${padR}px 0 ${padL}px`,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: iconBox,
                height: iconBox,
                borderRadius: "50%",
                backgroundColor: iconBg,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                transform: `scale(${0.6 + 0.4 * progress(frame, enterAt[i] + 2, 12, EASE.back)})`,
              }}
            >
              <DrawIcon name={t.icon} size={iconBox * 0.56} color={onColor(palette, iconBg)} progress={draw} stroke={2.4} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", minWidth: 0, flex: 1 }}>
              {texts[i].title.lines.map((line, k) => (
                <div key={`t${k}`} style={{ ...LINE, fontFamily: font.ui, fontWeight: 800, fontSize: titleSize, letterSpacing: "-0.015em", lineHeight: 1.25 }}>
                  {line}
                </div>
              ))}
              {texts[i].body.lines.map((line, k) => (
                <div
                  key={`b${k}`}
                  style={{ ...LINE, fontFamily: font.ui, fontWeight: 400, fontSize: bodySize, lineHeight: 1.4, color: alpha(palette.paper, 0.78) }}
                >
                  {line}
                </div>
              ))}
            </div>
            <div
              style={{
                position: "absolute",
                left: 0,
                bottom: 0,
                height: Math.max(2, 5 * u),
                width: "100%",
                backgroundColor: alpha(palette.paper, 0.3),
                transform: `scaleX(${timer})`,
                transformOrigin: "left",
              }}
            />
          </div>
        );
      })}
      {list.map((_, i) => (
        <Sfx key={i} name="pop" at={enterAt[i]} volume={0.5} enabled={sound} />
      ))}
    </AbsoluteFill>
  );
}

function ToastDemo(props: ToastProps) {
  return (
    <AbsoluteFill>
      <FakeScreen />
      <Toast {...props} />
    </AbsoluteFill>
  );
}

export const toastEntry = defineEntry<ToastProps>({
  id: "ov-toast",
  category: "overlays",
  title: "Notificaciones (toasts)",
  description:
    "Avisos tipo app con un ícono que se dibuja, título y texto: entran deslizando, se apilan de a tres como máximo y se van solos. Abajo al centro quedan perfectos como títulos sobre grabaciones de pantalla.",
  component: ToastDemo,
  defaultProps: {
    toasts: [
      { icon: "check", title: "Proyecto guardado", body: "Todos los cambios están en la nube." },
      { icon: "bolt", title: "Atajo: Ctrl + K", body: "Abre la paleta de comandos desde cualquier pantalla." },
      { icon: "bell", title: "Nuevo comentario en el video", body: "" },
    ],
    position: "bottom-center",
    every: 30,
    hold: 72,
    sound: true,
  },
  propsDoc: {
    toasts:
      "Lista de avisos { icon, title, body }. Íconos: check, info, bell, star, bolt, heart, play, link, pin, at, chat, camera, globe, music, user, arrow-up, arrow-down. Con body vacío queda un aviso de una línea.",
    position: "bottom-center (abajo al centro, el nuevo empuja a los anteriores hacia arriba) o top-right (arriba a la derecha, como las notificaciones del sistema).",
    every: "Cuadros entre un aviso y el siguiente.",
    hold: "Cuadros que queda cada aviso antes de irse (el cuarto empuja afuera al primero).",
    sound: "Si suena un «pop» con cada aviso.",
  },
  durationInFrames: 150,
  stillFrame: 84,
  palette: "aura",
  sounds: ["pop"],
  tags: ["notificación", "toast", "aviso", "grabación de pantalla", "tutorial"],
  tips: [
    "Para tutoriales usalos como títulos de paso: un aviso de una línea («Paso 2 · Elegí la plantilla») abajo al centro.",
    "Dejá cada aviso al menos 2 segundos (hold 60) para que se alcance a leer el cuerpo.",
    "Arriba a la derecha imitan una notificación real del sistema: ideal para «te llegó un mensaje» en una historia.",
  ],
});
