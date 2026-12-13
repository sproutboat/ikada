/**
 * The home page's block cards: each `[data-block-preview]` is an empty placeholder (the card has its own height) and
 * its live preview mounts when it is within 600px of the viewport. Nothing of React or the blocks loads before that.
 */
export function bootBlocks(): void {
  const hosts = document.querySelectorAll<HTMLElement>("[data-block-preview]");
  if (!hosts.length) return;
  const mount = (host: HTMLElement): void => {
    void import("../components/mount-block").then((m) => m.mountBlock(host, host.dataset.blockPreview ?? ""));
  };
  if (!("IntersectionObserver" in window)) return hosts.forEach(mount);
  // the placeholder is display: contents (no box of its own), so its card window is what is watched
  const watched = new Map<Element, HTMLElement>();
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        const host = watched.get(e.target);
        if (host) mount(host);
      }
    },
    { rootMargin: "600px 0px" },
  );
  hosts.forEach((h) => {
    const box = h.closest(".bwin") ?? h.parentElement ?? h;
    watched.set(box, h);
    io.observe(box);
  });
}
