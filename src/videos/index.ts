import type { ComponentType } from "react";

/**
 * Your own videos, made with Clapy's elements. Each one shows up in the Studio under "videos" and
 * renders with `npx remotion render src/index.ts <id> out/<id>.mp4`.
 *
 * Put your footage and music in public/media/ (ignored by git) and load it with
 * staticFile("media/<file>"). See docs/trabajar-con-claude.md.
 */
export type VideoDef = {
  id: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  component: ComponentType<any>;
  width: number;
  height: number;
  durationInFrames: number;
  fps?: number;
  defaultProps?: Record<string, unknown>;
};

export const VIDEOS: VideoDef[] = [
  // { id: "mi-presentacion", component: MiPresentacion, width: 1920, height: 1080, durationInFrames: 900 },
];
