import { createElement } from "react";
import { createRoot } from "react-dom/client";
import HeroBlueprint from "../../components/HeroBlueprint";

/**
 * Mounts the blueprint into its placeholder. It is a separate chunk so that React, Base UI and the sheet load after
 * first paint (hero/home.ts decides when) instead of in the page's first second. It replaces `client:only="react"`,
 * which would start them at once.
 */
export function startBlueprint(host: HTMLElement, version: string): void {
  createRoot(host).render(createElement(HeroBlueprint, { version }));
}
