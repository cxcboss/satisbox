import { useRef } from "react";
import type { C } from "../core/art";
import CanvasView from "./CanvasView";
import type { Point } from "../core/mathUtils";
// Static paper scenes need repainting only when their content is changed.
export default function SceneStill({
  title,
  draw,
  up,
  revision = "",
  animateUntil = 0,
}: {
  title: string;
  draw: (c: C) => void;
  up?: (p: Point) => void;
  revision?: string;
  animateUntil?: number;
}) {
  const plate = useRef<HTMLCanvasElement | null>(null),
    stamp = useRef("");
  return (
    <CanvasView
      title={title}
      up={up}
      draw={(c) => {
        if (
          !plate.current ||
          stamp.current !== revision ||
          performance.now() < animateUntil
        ) {
          const b = plate.current || document.createElement("canvas");
          if (!plate.current) {
            b.width = 720;
            b.height = 1240;
          }
          const g = b.getContext("2d")!;
          g.setTransform(2, 0, 0, 2, 0, 0);
          g.lineJoin = g.lineCap = "round";
          draw(g);
          stamp.current = revision;
          plate.current = b;
        }
        c.drawImage(plate.current, 0, 0, 360, 620);
      }}
    />
  );
}
