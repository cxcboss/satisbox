import { at, path, type C } from "../core/art";
import type { Level } from "../levels/types";
export function ghost(c: C, g: Level, id: number) {
  if (g.done || id === 8) return;
  const idle = g.time - g.lastValid,
    first = id === 1 && !g.validCount && g.time >= 1.2;
  const helping = first || g.time < g.hintUntil;
  const breathe = idle >= 15 && g.progress >= 0.65;
  if ((!helping && !breathe) || g.down) return;
  const h = g.hint;
  if (!h.from || !h.to) return;
  let { from: a, to: b } = h;
  if (
    first &&
    Math.floor((g.time - 1.2) / 2.5) % 2 === 1 &&
    !g.items[10]?.placed
  ) {
    a = g.items[0];
    b = g.items[0].target;
  }
  c.save();
  c.strokeStyle = "#e6b85ce0";
  c.lineWidth = 2 + Math.sin(g.time * 3) * 0.7;
  c.setLineDash([3, 4]);
  c.beginPath();
  c.ellipse(b.x, b.y, 23, 20, 0, 0, 7);
  c.stroke();
  c.restore();
  if (!helping) return;
  const cycle = ((g.time - (first ? 1.2 : 0)) % 2.5) / 2.5,
    t = Math.max(0, Math.min(1, (cycle - 0.18) / 0.59));
  const k = t * t * (3 - 2 * t);
  at(
    c,
    a.x + (b.x - a.x) * k,
    a.y + (b.y - a.y) * k,
    () => {
      c.globalAlpha = 0.69 + 0.2 * Math.sin(Math.PI * cycle);
      c.shadowColor = "#7e614a60";
      c.shadowBlur = 5;
      path(
        c,
        "M1 2 Q-2 -5 2 -6 Q5 -7 7 -1 L12 9 L13 5 Q15 2 18 6 Q21 3 24 7 Q27 5 30 9 L33 16 Q36 27 27 33 Q18 38 12 32 L1 19 Q-2 14 3 13 L9 18Z",
        "#fff6dd",
        "#8a745a",
        1.5,
      );
    },
    -0.19,
    0.77,
  );
}
