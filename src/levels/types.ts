import { audio } from "../core/AudioEngine";
import { ParticleSystem } from "../core/ParticleSystem";
import { pulse } from "../core/HapticEngine";
import {
  at,
  backdrop,
  box,
  ellipse,
  grad,
  label,
  stitch,
  type C,
} from "../core/art";
import { dist, type Point } from "../core/mathUtils";
import { GridSnapEngine, type Piece } from "../engines/GridSnapEngine";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
export type HintTarget = { from: Point; to: Point };
export type LevelMeta = {
  id: number;
  name: string;
  theme: string;
  limit: number;
};
export type LevelProps = { date?: string; toy?: number };
export const P = (x: number, y: number) => ({ x, y });
export abstract class Level {
  abstract name: string;
  abstract theme: string;
  abstract steps: MultiStepRestoreEngine;
  items: Piece[] = [];
  drag?: Piece;
  down?: Point;
  pointer?: Point;
  offset = 0;
  particles = new ParticleSystem();
  grid = new GridSnapEngine();
  time = 0;
  lastValid = 0;
  done = false;
  hintUntil = 0;
  validCount = 0;
  start = performance.now();
  onValid = () => {};
  tickCallback = () => {};
  background?: HTMLCanvasElement;
  plate?: HTMLCanvasElement;
  plateKey = "";
  celebration = 0;
  get progress() {
    return this.items.length
      ? this.items.filter((o) => o.placed).length / this.items.length
      : 0;
  }
  get hint(): HintTarget {
    const o = this.items.find((p) => !p.placed);
    return o
      ? { from: o, to: o.target }
      : { from: P(180, 310), to: P(180, 310) };
  }
  hintNow() {
    this.hintUntil = this.time + 4;
  }
  valid(p: Point, sound = "snap") {
    this.lastValid = this.time;
    this.validCount++;
    this.onValid();
    if (sound === "snap") audio.playSnap(this.validCount);
    if (sound === "key") audio.playKeycapClick();
    pulse();
    if (sound !== "rub") this.particles.burst(p.x, p.y, "star", 8);
    this.tickCallback();
  }
  advance(p: Point) {
    this.steps.advance(this.steps.index);
    this.particles.burst(p.x, p.y, "confetti", 25);
    if (this.steps.complete) this.finish();
  }
  finish() {
    this.done = true;
    this.celebration = this.time;
    this.particles.burst(180, 265, "confetti", 48);
  }
  begin(p: Point, offset: number) {
    this.down = p;
    this.pointer = p;
    this.offset = offset;
    this.drag = this.grid.hit(this.items, p);
    if (this.drag) {
      this.drag.returning = false;
      audio.playPickup();
    }
  }
  move(p: Point) {
    this.pointer = p;
    if (this.drag) Object.assign(this.drag, p);
  }
  end(p: Point) {
    const o = this.drag;
    if (o) {
      if (this.grid.drop(o, p)) {
        this.valid(p);
        if (this.items.every((a) => a.placed)) this.finish();
      } else if (this.down && dist(this.down, p) < 4) {
        this.grid.rotate(o);
      }
    }
    this.cancel();
  }
  cancel() {
    if (this.drag && !this.drag.placed) this.drag.returning = true;
    this.drag = undefined;
    this.down = undefined;
    this.pointer = undefined;
  }
  abstract scene(c: C, dt: number): void;
  draw(c: C, dt: number) {
    this.time += dt;
    this.grid.tick(this.items, dt);
    if (!this.background) {
      const b = document.createElement("canvas");
      b.width = 720;
      b.height = 1240;
      const g = b.getContext("2d")!;
      g.scale(2, 2);
      backdrop(g, this.theme);
      this.background = b;
    }
    const dynamic =
      !!this.down ||
      this.items.some((o) => o.returning) ||
      this.done ||
      this.time - this.lastValid < 0.7 ||
      this.theme === "zen";
    const key = [
      this.validCount,
      this.steps.index,
      this.items.map((o) => o.angle).join(","),
      this.time < this.hintUntil,
    ].join("/");
    if (!this.plate || dynamic || key !== this.plateKey) {
      if (!this.plate) {
        this.plate = document.createElement("canvas");
        this.plate.width = 720;
        this.plate.height = 1240;
      }
      const g = this.plate.getContext("2d")!;
      g.setTransform(2, 0, 0, 2, 0, 0);
      g.drawImage(this.background, 0, 0, 360, 620);
      g.lineJoin = g.lineCap = "round";
      this.scene(g, dt);
      this.plateKey = key;
    }
    c.drawImage(this.plate, 0, 0, 360, 620);
    this.particles.draw(c, dt);
  }
  objects(c: C, paint: (o: Piece) => void) {
    const order = [
      ...this.items.filter((o) => o !== this.drag),
      ...(this.drag ? [this.drag] : []),
    ];
    for (const o of order) {
      if (o.kind === "hidden") continue;
      const lift = o === this.drag ? this.offset : 0;
      if (o === this.drag)
        ellipse(
          c,
          o.x,
          o.y + 2,
          o.w * 0.53,
          Math.max(4, o.h * 0.16),
          "rgba(74,63,53,.25)",
        );
      at(
        c,
        o.x,
        o.y - lift,
        () => {
          c.shadowColor = "rgba(74,63,53,.18)";
          c.shadowBlur = o === this.drag ? 6 : 2;
          c.shadowOffsetY = o.placed ? 1 : 3;
          paint(o);
        },
        (o.angle * Math.PI) / 180,
      );
    }
  }
  tray(c: C, title: string, sub: string) {
    box(
      c,
      18,
      448,
      324,
      110,
      15,
      grad(c, 18, 448, "#f0dcc0", "#d3b89b", 280, 110),
      "#a98d72",
      1.5,
    );
    stitch(c, 23, 453, 314, 100, 10, "#ac8c6e");
    label(c, title, 180, 463, 8, "#7d6856", "bold");
    label(c, sub, 180, 578, 9, "#76604f", "italic");
  }
}
