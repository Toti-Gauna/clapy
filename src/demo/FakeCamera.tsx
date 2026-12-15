import { useDemoHidden } from "./context";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/**
 * A stand-in for a webcam shot: a room, a window with blinds and an abstract silhouette.
 * Not a real person, so the demos never need anyone's footage. Sizes itself with container units.
 */
function FakeCameraInner({ tone = "#2B2F3A" }: { tone?: string }) {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 22) * 0.6;
  const sway = Math.sin(frame / 37) * 0.5;
  return (
    <AbsoluteFill style={{ containerType: "size", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, #CFC6B8 0%, #B9AF9F 62%, #A39886 100%)" }} />
      <div
        style={{
          position: "absolute",
          right: "6cqw",
          top: "10cqh",
          width: "26cqw",
          height: "62cqh",
          background: "repeating-linear-gradient(180deg, #F1EEE7 0 2.2cqh, #D9D3C7 2.2cqh 3cqh)",
          border: "1.2cqh solid #E9E4DA",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(70cqw 60cqh at 80% 30%, rgba(255,250,235,0.45), transparent 70%)" }} />
      <div
        style={{
          position: "absolute",
          left: `${50 + sway}%`,
          bottom: 0,
          transform: "translateX(-50%)",
          width: "52cqw",
          height: "34cqh",
          borderRadius: "22cqh 22cqh 0 0",
          backgroundColor: tone,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `${50 + sway}%`,
          top: `${26 + bob}cqh`,
          transform: "translateX(-50%)",
          width: "21cqh",
          height: "27cqh",
          borderRadius: "50%",
          backgroundColor: "#8C6F5C",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: `${50 + sway}%`,
          top: `${22 + bob}cqh`,
          transform: "translateX(-50%)",
          width: "23cqh",
          height: "12cqh",
          borderRadius: "12cqh 12cqh 4cqh 4cqh",
          backgroundColor: "#2A211C",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(120% 90% at 50% 45%, transparent 60%, rgba(0,0,0,0.25) 100%)" }} />
    </AbsoluteFill>
  );
}

/** Hidden in transparent exports (see ./context). */
export function FakeCamera(props: Parameters<typeof FakeCameraInner>[0]) {
  return useDemoHidden() ? null : <FakeCameraInner {...props} />;
}
