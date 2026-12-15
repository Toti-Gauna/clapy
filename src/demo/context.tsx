import { createContext, useContext, type ReactNode } from "react";

/**
 * When the showcase is exported with a transparent background (`transparent: true`), the demo
 * stand-ins (FakeCamera, FakeScreen, DemoScene) render nothing, so only the element itself ends up
 * in the video: a lower third, a transition's bars, a phone frame… ready to drop into any editor.
 */
const DemoContext = createContext<{ hidden: boolean }>({ hidden: false });

export function DemoBackdrop({ hidden, children }: { hidden: boolean; children: ReactNode }) {
  return <DemoContext.Provider value={{ hidden }}>{children}</DemoContext.Provider>;
}

/** True when the demo stand-ins should not render (transparent export). */
export function useDemoHidden(): boolean {
  return useContext(DemoContext).hidden;
}
