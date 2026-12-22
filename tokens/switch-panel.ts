/** Shared by the Tailwind theme, the registry and plain CSS consumers. Limit each rule to one panel. */
const root = '[data-slot="switch-panel"]';
const child = ' > [data-slot="switch-panel-item"]';
const item = root + child;
const hidden = item + '[aria-hidden="true"]';

interface PanelRules {
  [selector: string]: Record<string, string>;
}

export const panelLayout: PanelRules = {
  [`:where(${root})`]: { display: "grid" },
  [item]: { "grid-area": "1 / 1", "min-width": "0" },
  [hidden]: { visibility: "hidden", "pointer-events": "none" },
};

const moving = ':root:not([data-motion="reduce"]) ';
const lines = " > [data-stagger] > *";
const targets = (selector: string) => {
  const view = moving + selector;
  return `${view} > :not([data-stagger]), ${view}${lines}`;
};
const stagger = root + '[data-preset="stagger"]' + child;
const leaving = stagger + '[aria-hidden="true"]';
const line = moving + stagger + lines;
const fade = moving + root + '[data-preset="fade"]' + child;
const subtle = moving + root + '[data-preset="subtle"]' + child;
const delay = "var(--sb-panel-delay)";
const ease = "var(--ease-out, ease-out)";

// Only the outgoing view delays visibility. It becomes inert immediately.
export const panelMotion: PanelRules = {
  [fade]: { transition: "opacity 150ms ease-out" },
  [fade + '[aria-hidden="true"]']: { opacity: "0", transition: "opacity 90ms ease-out, visibility 0s linear 90ms" },
  [subtle]: { transition: `opacity 180ms ${ease} 45ms, translate 240ms ${ease} 45ms` },
  [subtle + '[aria-hidden="true"]']: {
    opacity: "0",
    translate: "0 4px",
    transition: "opacity 100ms ease-out, visibility 0s linear 100ms, translate 0s linear 100ms",
  },
  [moving + leaving]: { transition: "visibility 0s linear 160ms" },
  [targets(stagger)]: {
    "--sb-panel-delay": "130ms",
    transition: `opacity 380ms ${ease} ${delay}, translate 520ms ${ease} ${delay}, filter 380ms ${ease} ${delay}`,
  },
  [line + ":first-child"]: { "--sb-panel-delay": "90ms" },
  [line + ":nth-child(2)"]: { "--sb-panel-delay": "140ms" },
  [line + ":nth-child(3)"]: { "--sb-panel-delay": "190ms" },
  [line + ":nth-child(4)"]: { "--sb-panel-delay": "240ms" },
  [line + ":nth-child(n+5)"]: { "--sb-panel-delay": "290ms" },
  [targets(leaving)]: {
    opacity: "0",
    translate: "0 10px",
    "transition-duration": "160ms",
    "transition-delay": "0s",
  },
  [moving + leaving + lines]: { filter: "blur(3px)" },
};
