// The land: a sand tone pair, a pale beach band along the coast with a dashed inner line and stippling, a white surf line
// on the sea side, and the rings. Nothing here moves the simulation: it reads the render field (R in world.ts) and adds
// static vector geometry to the base layer, redrawn only when the camera, size, theme or mask change.
import type { Palette } from "./palette";
import { GRID, lerp, march, R, renderGrid, rng, sstep, type World } from "./world";

type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number): RGB => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/** one pixel of the land tint (e > 0 is land): the sand pair by height, and the beach band at the water's edge */
export function landTint(P: Palette, e: number): RGB {
  return mix(mix(P.land, P.land2, Math.min(1, e * 1.4)), P.beach, 1 - sstep(0.01, 0.048, e));
}

interface Art {
  /** the surf line, just off the coast */
  surf: Path2D;
  /** the inner edge of the beach band */
  beachIn: Path2D;
  /** stipple on the beach */
  dots: Path2D;
}
let art: Art | null = null;
function line(v: Float32Array, level: number): Path2D {
  const p = new Path2D();
  march(v, GRID.gw, GRID.gh, GRID.cs, level, p, GRID.x0, GRID.y0);
  return p;
}
function landArt(): Art {
  if (art) return art;
  const rnd = rng(4242);
  const dots = new Path2D();
  for (let y = 0; y < 900; y += 4.5)
    for (let x = 0; x < 1440; x += 4.5) {
      const px = x + (rnd() - 0.5) * 4;
      const py = y + (rnd() - 0.5) * 4;
      const e = R(px, py);
      if (e > 0.004 && e < 0.044 && rnd() < 0.34) {
        dots.moveTo(px, py);
        dots.lineTo(px + 0.05, py);
      }
    }
  const r = renderGrid();
  return (art = { surf: line(r, -0.017), beachIn: line(r, 0.046), dots });
}

/** the land's line work, in world space, under the camera's transform (lw: a screen-pixel width in world units) */
export function drawLandArt(c: CanvasRenderingContext2D, P: Palette, lw: (w: number) => number, w: World): void {
  const A = landArt();
  for (let i = 0; i < 8; i++) {
    c.strokeStyle = `rgba(${P.landInk},${((P.dark ? 0.2 : 0.26) * (1 - i * 0.09)).toFixed(3)})`;
    c.lineWidth = lw(0.6);
    c.stroke(w.paths.land[i]!);
  }
  c.setLineDash([lw(2.2), lw(2.6)]);
  c.strokeStyle = `rgba(${P.landInk},${P.dark ? 0.55 : 0.6})`;
  c.lineWidth = lw(0.8);
  c.stroke(A.beachIn);
  c.strokeStyle = `rgba(${P.dark ? P.foam.join(",") : "255,255,255"},${P.dark ? 0.55 : 0.95})`;
  c.lineWidth = lw(1.1);
  c.stroke(A.surf);
  c.setLineDash([]);
  c.lineWidth = lw(1.5);
  c.strokeStyle = `rgba(${P.landInk},${P.dark ? 0.7 : 0.62})`;
  c.stroke(A.dots);
}
