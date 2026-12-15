import { useDemoHidden } from "./context";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT } from "../system/fonts";
import { accentAt, alpha, luminance, type Palette } from "../system/palettes";
import { useClapy } from "../system/provider";

const SCREEN_BG = "#0E1016";

function contrast(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** A palette color that shows on the dark screen (dark accents, as in inverted duos, swap for a light one). */
function visible(p: Palette, c: string): string {
  if (contrast(c, SCREEN_BG) >= 2.2) return c;
  for (const alt of [p.paper, p.ink]) if (contrast(alt, SCREEN_BG) >= 2.2) return alt;
  return "#E8EAF0";
}

const textOn = (c: string) => (luminance(c) > 0.3 ? "#0B0B0B" : "#FFFFFF");

/** Layout for tall and square boxes (phone screens, vertical crops): fewer columns, shorter hero. */
const RESPONSIVE_CSS = `
.fs-tab, .fs-url { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
@container fs (max-aspect-ratio: 6/5) {
  .fs-cards { grid-template-columns: repeat(3, 1fr) !important; }
  .fs-card { aspect-ratio: 4 / 3 !important; }
  .fs-hero { height: 26cqh !important; }
  .fs-tab { width: 22cqw !important; }
  .fs-tab-2 { display: none !important; }
}
@container fs (max-aspect-ratio: 4/5) {
  .fs-cards { grid-template-columns: repeat(2, 1fr) !important; row-gap: 1.6cqh !important; }
  .fs-card { aspect-ratio: 16 / 10 !important; }
  .fs-hero { height: 22cqh !important; }
  .fs-nav-3, .fs-nav-2 { display: none !important; }
  .fs-tab { width: 30cqw !important; }
  .fs-tab-1, .fs-tab-2 { display: none !important; }
  .fs-open { width: 26cqw !important; }
}
`;

/**
 * A made-up desktop screen recording (browser bar + web app + taskbar) to demo screen layouts
 * without real footage. It sizes itself with container units, so it fits any box.
 */
function FakeScreenInner({
  chrome = true,
  taskbar = true,
  title = "Proyecto Alfa",
  scroll = 0,
}: {
  chrome?: boolean;
  taskbar?: boolean;
  title?: string;
  /** Scroll of the page, 0 to 1. */
  scroll?: number;
}) {
  const { palette } = useClapy();
  const frame = useCurrentFrame();
  const a0 = visible(palette, accentAt(palette, 0));
  const a1 = visible(palette, accentAt(palette, 1));
  const a2 = visible(palette, accentAt(palette, 2));
  const cardColors = [a0, a1, a2, visible(palette, accentAt(palette, 3)), visible(palette, accentAt(palette, 4)), a0];
  const heroText = textOn(a0);
  const cursorX = 58 + Math.sin(frame / 40) * 14;
  const cursorY = 46 + Math.cos(frame / 53) * 10;
  return (
    <AbsoluteFill style={{ containerType: "size", containerName: "fs", backgroundColor: SCREEN_BG, fontFamily: FONT.ui, color: "#E8EAF0" }}>
      <style>{RESPONSIVE_CSS}</style>
      {chrome && (
        <div style={{ height: "11cqh", backgroundColor: "#1B1E27", borderBottom: "0.2cqh solid #2A2E3A", flexShrink: 0 }}>
          <div style={{ display: "flex", gap: "0.8cqw", padding: "0.9cqh 1.2cqw 0", height: "4.6cqh", alignItems: "flex-end" }}>
            {["Proyecto Alfa", "Documentación", "Correo"].map((t, i) => (
              <div
                key={t}
                className={`fs-tab fs-tab-${i}`}
                style={{
                  width: "13cqw",
                  height: "3.7cqh",
                  borderRadius: "0.6cqh 0.6cqh 0 0",
                  backgroundColor: i === 0 ? "#0E1016" : "#252936",
                  fontSize: "1.5cqh",
                  display: "flex",
                  alignItems: "center",
                  paddingLeft: "0.8cqw",
                  color: i === 0 ? "#E8EAF0" : "#8A90A2",
                }}
              >
                {t}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "1cqw", padding: "0.8cqh 1.2cqw" }}>
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ width: "1.6cqh", height: "1.6cqh", borderRadius: "50%", backgroundColor: "#3A3F4E" }} />
            ))}
            <div
              className="fs-url"
              style={{
                flex: 1,
                minWidth: 0,
                height: "3.6cqh",
                borderRadius: "1.8cqh",
                backgroundColor: "#0E1016",
                fontSize: "1.6cqh",
                display: "flex",
                alignItems: "center",
                paddingLeft: "1.2cqw",
                color: "#9AA0B2",
              }}
            >
              demo.clapy.app/proyecto-alfa
            </div>
          </div>
        </div>
      )}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${-scroll * 30}cqh)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: "2cqw", padding: "2cqh 3cqw" }}>
            <div style={{ fontWeight: 800, fontSize: "2.6cqh", letterSpacing: "-0.03em" }}>
              demo<span style={{ color: a0 }}>.</span>
            </div>
            {["Inicio", "Proyectos", "Equipo", "Ajustes"].map((t, i) => (
              <div key={t} className={`fs-nav-${i}`} style={{ fontSize: "1.8cqh", color: i === 0 ? "#FFFFFF" : "#8A90A2", whiteSpace: "nowrap" }}>
                {t}
              </div>
            ))}
            <div style={{ marginLeft: "auto", width: "3.6cqh", height: "3.6cqh", borderRadius: "50%", backgroundColor: a1 }} />
          </div>
          <div
            className="fs-hero"
            style={{
              margin: "0 3cqw",
              height: "30cqh",
              borderRadius: "1.6cqh",
              background: `linear-gradient(120deg, ${alpha(a0, 0.85)}, ${alpha(a2, 0.6)})`,
              padding: "4cqh 3cqw",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-end",
              gap: "1.2cqh",
            }}
          >
            <div style={{ fontSize: "5cqh", fontWeight: 800, letterSpacing: "-0.03em", color: heroText, lineHeight: 1.05 }}>{title}</div>
            <div style={{ fontSize: "2cqh", color: alpha(heroText, 0.75) }}>Panel de ejemplo generado para las demos de Clapy.</div>
            <div
              className="fs-open"
              style={{
                width: "12cqw",
                height: "4.4cqh",
                borderRadius: "2.2cqh",
                backgroundColor: heroText,
                color: textOn(heroText),
                fontSize: "1.8cqh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 600,
              }}
            >
              Abrir
            </div>
          </div>
          <div style={{ padding: "3cqh 3cqw 1.4cqh", fontSize: "2.2cqh", fontWeight: 600 }}>Recientes</div>
          <div className="fs-cards" style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "1.2cqw", padding: "0 3cqw" }}>
            {cardColors.map((c, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: "0.8cqh" }}>
                <div
                  className="fs-card"
                  style={{
                    aspectRatio: "3 / 4",
                    borderRadius: "1.2cqh",
                    background: `linear-gradient(160deg, ${alpha(c, 0.9)}, ${alpha(c, 0.25)})`,
                  }}
                />
                <div style={{ fontSize: "1.6cqh", color: "#C9CDD8" }}>Elemento {i + 1}</div>
              </div>
            ))}
          </div>
        </div>
        <svg
          viewBox="0 0 24 24"
          style={{ position: "absolute", left: `${cursorX}%`, top: `${cursorY}%`, width: "3.2cqh", height: "3.2cqh" }}
        >
          <path d="M3 2 L3 20 L8 15 L11.5 22 L14.5 20.5 L11 13.5 L18 13.5 Z" fill="#FFFFFF" stroke="#0B0B0B" strokeWidth={1.2} />
        </svg>
      </div>
      {taskbar && (
        <div
          style={{
            height: "6cqh",
            backgroundColor: "#151821",
            borderTop: "0.2cqh solid #2A2E3A",
            display: "flex",
            alignItems: "center",
            gap: "0.9cqw",
            padding: "0 1.2cqw",
            flexShrink: 0,
          }}
        >
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              style={{
                width: "3.4cqh",
                height: "3.4cqh",
                borderRadius: "0.7cqh",
                backgroundColor: i === 0 ? a0 : i % 2 ? "#2E3342" : "#3A4054",
              }}
            />
          ))}
          <div style={{ marginLeft: "auto", fontSize: "1.6cqh", color: "#C9CDD8", fontFamily: FONT.mono }}>12:00</div>
        </div>
      )}
    </AbsoluteFill>
  );
}

/** Hidden in transparent exports (see ./context). */
export function FakeScreen(props: Parameters<typeof FakeScreenInner>[0]) {
  return useDemoHidden() ? null : <FakeScreenInner {...props} />;
}
