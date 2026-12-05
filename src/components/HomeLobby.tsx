import { useRef } from "react";
import CanvasView from "./SceneStill";
import {
  at,
  backdrop,
  box,
  cosmetic,
  bottle,
  key,
  ingredient,
  ellipse,
  flower,
  grad,
  landscape,
  label,
  line,
  path,
  sprig,
  stitch,
  type C,
} from "../core/art";
import { names } from "../levels/registry";
import { save, unlocked } from "../services/SaveManager";
import { woven } from "../levels/Lv05RugRestore";
export type Page = "map" | "room" | "daily" | "toys";
export function Nav({ page, go }: { page: Page; go: (p: Page) => void }) {
  return (
    <nav>
      {(["map", "room", "daily", "toys"] as Page[]).map((key, i) => (
        <button
          aria-current={page === key ? "page" : undefined}
          onClick={() => go(key)}
          key={key}
        >
          <b>{["⌘", "⌂", "▦", "◉"][i]}</b>
          {["关卡", "小屋", "每日", "游乐场"][i]}
        </button>
      ))}
    </nav>
  );
}
const points = [
  [99, 155],
  [251, 187],
  [99, 250],
  [247, 286],
  [100, 350],
  [244, 386],
  [102, 451],
  [244, 485],
];
export function miniature(c: C, i: number) {
  if (i === 0) cosmetic(c, 2);
  else if (i === 1) key(c, "Q", "#b6c8b0");
  else if (i === 2) ingredient(c, 0);
  else if (i === 3) bottle(c, 7);
  else if (i === 4) woven(c, -24, -22, 48, 44);
  else if (i === 5) landscape(c, -24, -17, 48, 34);
  else if (i === 6) {
    path(c, "M-20 -19 L-4 -24 L12 -4 L-25 -2Z", "#cdb385");
    line(c, 0, -8, 7, 16, "#8b7863", 3);
    ellipse(c, 6, 17, 16, 3, "#a78a6e");
  } else {
    for (let j = 0; j < 4; j++)
      ellipse(
        c,
        -9 + (j % 2) * 17,
        -9 + Math.floor(j / 2) * 17,
        9,
        9,
        "#c4d9c7",
        "#88a89b",
      );
  }
}
export default function HomeLobby({
  open,
  debug,
}: {
  open: (id: number) => void;
  debug: () => void;
}) {
  const taps = useRef<number[]>([]);
  return (
    <>
      <CanvasView
        title="手账关卡地图"
        revision={JSON.stringify([save.best, save.all])}
        draw={(c) => {
          backdrop(c, "makeup");
          box(
            c,
            24,
            93,
            312,
            448,
            8,
            grad(c, 24, 93, "#f5e7ca", "#decaab", 300, 430),
            "#b39875",
          );
          stitch(c, 30, 99, 300, 435, 5, "#bba083");
          c.save();
          c.setLineDash([3, 5]);
          c.strokeStyle = "#ae9574";
          c.lineWidth = 2;
          c.beginPath();
          points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
          c.stroke();
          c.restore();
          points.forEach(([x, y], i) =>
            at(c, x, y, () => {
              c.globalAlpha = i + 1 <= unlocked() ? 1 : 0.55;
              ellipse(c, 0, 0, 35, 28, "#e9d6b6", "#aa9374");
              at(c, 0, -2, () => miniature(c, i), -0.05, 0.76);
              label(c, String(i + 1).padStart(2, "0"), -32, -20, 10, "#80694f");
              label(c, names[i], 0, 35, 11);
              if (save.best[i + 1])
                label(c, "✦".repeat(save.best[i + 1]), 0, -31, 9, "#ad7f43");
            }),
          );
          sprig(c, 312, 139, -0.63, 0.66);
          flower(c, 49, 506, 0.7);
        }}
        up={(p) => {
          const k = points.findIndex(
            ([x, y]) => Math.abs(p.x - x) < 58 && Math.abs(p.y - y) < 33,
          );
          if (k >= 0) open(k + 1);
        }}
      />
      <header className="page-title">
        <button
          className="map-title"
          onClick={() => {
            const t = performance.now();
            taps.current = [...taps.current.filter((n) => t - n < 2300), t];
            if (taps.current.length >= 5) {
              taps.current = [];
              debug();
            }
          }}
        >
          奇趣解压盒
        </button>
        <span>✦ {save.stars}</span>
      </header>
    </>
  );
}
