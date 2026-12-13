import { createElement } from "react";
import { createRoot } from "react-dom/client";
import BlockPreview from "./BlockPreview";

/** Mounts one block's live preview into its placeholder (the home page's block cards). */
export function mountBlock(host: HTMLElement, slug: string): void {
  createRoot(host).render(createElement(BlockPreview, { slug }));
}
