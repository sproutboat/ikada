import type { ClientDirective } from "astro";
import { afterFirstPaint } from "./after-paint";

/**
 * `client:late`: hydrate behind the first largest paint (see after-paint.ts). For islands that nothing on screen
 * waits for, such as the toast deck: it is ready long before anyone can click a button that raises a toast.
 */
const late: ClientDirective = (load) => {
  afterFirstPaint(() => {
    void load().then((hydrate) => hydrate());
  }, 2500);
};
export default late;
