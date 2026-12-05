import { Level, P } from "./types";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
import { ScratchCleanEngine } from "../engines/ScratchCleanEngine";
import {
  at,
  box,
  ellipse,
  grad,
  landscape,
  line,
  sprig,
  wood,
  type C,
} from "../core/art";
import { audio } from "../core/AudioEngine";
import { dist, seeded, type Point } from "../core/mathUtils";
export default class Zen extends Level {
  name = "无限解压游乐场";
  theme = "zen";
  steps = new MultiStepRestoreEngine([
    "快递气泡膜",
    "雨夜雾玻璃",
    "禅意枯山水",
  ]);
  popped = new Set<number>();
  fog = new ScratchCleanEngine(40, 151, 280, 314, 25, 1.01);
  sand = document.createElement("canvas");
  drops: { x: number; y: number; v: number }[] = [];
  prev?: Point;
  lastPop = -1;
  floor?: HTMLCanvasElement;
  constructor(toy = 0) {
    super();
    this.steps.index = toy;
    this.reset();
  }
  reset() {
    this.popped.clear();
    this.drops = [];
    this.sand.width = 560;
    this.sand.height = 628;
    this.fog.ctx.fillStyle = "#c1c9bded";
    this.fog.ctx.fillRect(0, 0, 280, 314);
    const r = seeded("dew");
    for (let i = 0; i < 170; i++) {
      const x = r() * 280,
        y = r() * 314;
      ellipse(this.fog.ctx, x, y, 1.5, 2.7, "#e8ece0aa");
    }
    this.fog.last = undefined;
  }
  get progress() {
    return this.popped.size / 56;
  }
  begin(p: Point, offset: number) {
    super.begin(p, offset);
    this.prev = undefined;
    this.move(p);
  }
  move(p: Point) {
    super.move(p);
    if (!this.down || p.x < 40 || p.x > 320 || p.y < 151 || p.y > 465) {
      this.prev = undefined;
      return;
    }
    const s = this.steps.index;
    if (s === 0) {
      const index = Array.from({ length: 56 }, (_, i) => i).find(
        (i) => dist(this.bubble(i), p) < 17,
      );
      if (index !== undefined && !this.popped.has(index)) {
        this.popped.add(index);
        this.lastPop = index;
        audio.playPop();
        this.valid(p, "pop");
      }
    } else if (s === 1) {
      if (this.fog.paint(p)) {
        audio.updateScrub(4);
        if (this.validCount % 7 === 0)
          this.drops.push({ x: p.x, y: p.y, v: 4 });
        this.valid(p, "rub");
      }
    } else if (this.prev) {
      const c = this.sand.getContext("2d")!,
        a = this.prev,
        dx = p.x - a.x,
        dy = p.y - a.y,
        len = Math.hypot(dx, dy);
      if (len > 1) {
        c.save();
        c.scale(2, 2);
        c.translate(-40, -151);
        c.lineCap = "round";
        for (let j = 0; j < 4; j++) {
          const ofs = (j - 1.5) * 4,
            nx = (-dy / len) * ofs,
            ny = (dx / len) * ofs;
          line(c, a.x + nx, a.y + ny, p.x + nx, p.y + ny, "#a99572", 2.5);
          line(
            c,
            a.x + nx - 1,
            a.y + ny - 1,
            p.x + nx - 1,
            p.y + ny - 1,
            "#f4e2b8",
            1,
          );
        }
        c.restore();
        audio.updateScrub(len);
        this.valid(p, "rub");
      }
    }
    this.prev = p;
  }
  end() {
    this.prev = undefined;
    this.fog.last = undefined;
    this.cancel();
  }
  bubble(i: number) {
    return P(64 + (i % 7) * 38, 177 + Math.floor(i / 7) * 38);
  }
  scene(c: C, dt: number) {
    const s = this.steps.index;
    wood(c, 27, 137, 306, 343);
    if (s === 0) {
      box(
        c,
        40,
        151,
        280,
        314,
        9,
        grad(c, 40, 151, "#cfddd2", "#98bcb7", 280, 314),
        "#8ca6a1",
      );
      for (let i = 0; i < 56; i++) {
        const p = this.bubble(i),
          flat = this.popped.has(i);
        const g = c.createRadialGradient(p.x - 6, p.y - 7, 1, p.x, p.y, 17);
        g.addColorStop(0, flat ? "#b8cbc0" : "#edf2da");
        g.addColorStop(0.68, flat ? "#a7c1b8" : "#c7dbce");
        g.addColorStop(1, "#94afa6");
        ellipse(c, p.x, p.y, 16, flat ? 12 : 16, g, "#8da99f");
        if (flat) {
          line(c, p.x - 7, p.y + 2, p.x + 5, p.y - 2, "#91aaa1", 1);
        } else ellipse(c, p.x - 5, p.y - 6, 4, 2, "#fcf9de");
      }
    } else if (s === 1) {
      box(
        c,
        40,
        151,
        280,
        314,
        1,
        grad(c, 40, 151, "#616a81", "#a6b3ad", 10, 314),
      );
      const rng = seeded("rain");
      for (let i = 0; i < 20; i++) {
        let x = 40 + rng() * 258,
          y = 260 + rng() * 130;
        box(c, x, y, 12 + rng() * 20, 465 - y, 0, "#667477", "");
        for (let j = y + 6; j < 455; j += 12)
          if (rng() > 0.48) box(c, x + 4, j, 4, 5, 0, "#dfbf82", "");
      }
      for (const d of this.drops) {
        d.v += dt * 7;
        d.y += d.v * dt;
        const g = this.fog.ctx;
        g.save();
        g.globalCompositeOperation = "destination-out";
        ellipse(g, d.x - 40, d.y - 151, 3, 5, "#faf6f0");
        g.restore();
      }
      this.drops = this.drops.filter((d) => d.y < 461);
      this.fog.draw(c, dt);
      for (const d of this.drops) ellipse(c, d.x, d.y, 2.5, 4, "#e6eee0bb");
      line(c, 180, 151, 180, 465, "#8b8574", 6);
    } else {
      box(c, 40, 151, 280, 314, 4, "#d9c9a8");
      if (!this.floor) {
        this.floor = document.createElement("canvas");
        this.floor.width = 560;
        this.floor.height = 628;
        const g = this.floor.getContext("2d")!;
        g.scale(2, 2);
        const r = seeded("sand");
        for (let i = 0; i < 1200; i++)
          ellipse(
            g,
            1 + r() * 277,
            1 + r() * 311,
            0.65,
            0.49,
            i % 2 ? "#ebdbb8" : "#bba889",
          );
      }
      c.drawImage(this.floor, 40, 151, 280, 314);
      c.drawImage(this.sand, 40, 151, 280, 314);
      for (const [x, y, w] of [
        [92, 219, 26],
        [114, 237, 16],
        [266, 390, 28],
      ]) {
        ellipse(c, x + 2, y + 4, w, w * 0.57, "#9f987c");
        ellipse(
          c,
          x,
          y,
          w,
          w * 0.62,
          grad(c, x - w, y - w, "#b6b69f", "#7a897b"),
        );
        sprig(c, x - w, y + 7, -0.45, 0.29, "#939e78");
      }
    }
  }
}
