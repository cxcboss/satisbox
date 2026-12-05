import { Level, P } from "./types";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
import { piece } from "../engines/GridSnapEngine";
import { ScratchCleanEngine } from "../engines/ScratchCleanEngine";
import { at, box, ellipse, grad, label, line, path, type C } from "../core/art";
import { audio } from "../core/AudioEngine";
import { dist, seeded, type Point } from "../core/mathUtils";
export function woven(c: C, x: number, y: number, w: number, h: number) {
  at(c, x, y, () => {
    c.scale(w / 254, h / 266);
    for (let j = 0; j < 2; j++)
      for (let i = 3; i < 254; i += 4)
        line(
          c,
          i,
          j ? 265 : 1,
          i + Math.sin(i) * 2,
          j ? 274 : -8,
          "#ccb99a",
          1.5,
        );
    box(c, 0, 0, 254, 266, 2, "#b77963", "#936c52");
    box(c, 10, 10, 234, 246, 1, "#dbc59b", "#7b8370", 4);
    box(c, 21, 21, 212, 224, 1, "#78958c", "#9c6756", 3);
    c.save();
    c.beginPath();
    c.rect(22, 22, 210, 222);
    c.clip();
    for (let r = -1; r < 5; r++)
      for (let k = -1; k < 5; k++)
        at(c, 30 + k * 62 + (r % 2) * 31, 29 + r * 59, () => {
          path(c, "M0 -32 L30 0 L0 32 L-30 0Z", "#dbad7e", "#f0d6a4", 2);
          path(c, "M0 -22 L18 0 L0 22 L-18 0Z", "#a86d5b", "");
          path(c, "M0 -9 L8 0 L0 9 L-8 0Z", "#e8cfa0", "");
        });
    c.restore();
    for (let j = 0; j < 266; j += 3) line(c, 0, j, 254, j, "#f3dbb526", 0.7);
  });
}
export default class Rug extends Level {
  name = "暴雨后的地毯";
  theme = "rug";
  steps = new MultiStepRestoreEngine([
    "枯叶入桶",
    "喷满泡沫",
    "圆刷打圈",
    "冲走泥水",
  ]);
  foam = new ScratchCleanEngine(53, 175, 254, 266, 25, 0.85, true);
  brush = new ScratchCleanEngine(53, 175, 254, 266, 34, 0.93);
  rinse = new ScratchCleanEngine(53, 175, 254, 266, 27, 0.94);
  dirt = document.createElement("canvas");
  history: Point[] = [];
  brushPoints: Point[] = [];
  cached?: HTMLCanvasElement;
  constructor() {
    super();
    this.items = [P(89, 222), P(199, 294), P(260, 369), P(128, 395)].map(
      (p, i) => piece("leaf", i, p.x, p.y, 35, 35, 283, 494),
    );
    this.dirt.width = 254;
    this.dirt.height = 266;
    const c = this.dirt.getContext("2d")!,
      rng = seeded("rainy rug");
    c.fillStyle = "#94806a";
    c.fillRect(0, 0, 254, 266);
    for (let i = 0; i < 1200; i++)
      ellipse(
        c,
        rng() * 254,
        rng() * 266,
        1 + rng() * 8,
        1 + rng() * 5,
        ["#766c5d66", "#b29a7f66", "#d0b49555"][i % 3],
      );
    this.brush.ctx.fillStyle = "#faf1da";
    this.brush.ctx.fillRect(0, 0, 254, 266);
    this.rinse.ctx.fillStyle = "#b5aca0";
    this.rinse.ctx.fillRect(0, 0, 254, 266);
    for (let i = 0; i < 750; i++)
      ellipse(
        this.rinse.ctx,
        rng() * 254,
        rng() * 266,
        1 + rng() * 5,
        1 + rng() * 4,
        "#e8dfcb90",
      );
  }
  get progress() {
    return (
      (this.items.filter((o) => o.placed).length / 4 +
        this.foam.progress +
        this.brush.progress +
        this.rinse.progress) /
      4
    );
  }
  get hint() {
    if (this.steps.index === 0) return super.hint;
    return { from: P(95, 248), to: P(246, 380) };
  }
  move(p: Point) {
    const prev = this.pointer;
    super.move(p);
    if (!this.down || this.steps.index < 1 || this.steps.complete) return;
    const stage = this.steps.index,
      mask = [this.foam, this.brush, this.rinse][stage - 1];
    if (stage === 2) {
      this.history.push(p);
      if (this.history.length > 13) this.history.shift();
      if (this.history.length < 4) return;
      const a = this.history[0],
        b = this.history[this.history.length >> 1];
      const turn = Math.abs(
        (b.x - a.x) * (p.y - b.y) - (b.y - a.y) * (p.x - b.x),
      );
      if (turn < 16) {
        mask.last = undefined;
        return;
      }
    }
    if (mask.paint(p)) {
      this.valid(p, "rub");
      if (stage === 2) audio.updateScrub(prev ? dist(p, prev) : 5);
      else if (this.validCount % 3 === 0) audio.playSpray();
      if (this.validCount % 5 === 0)
        this.particles.burst(p.x, p.y, stage === 1 ? "bubble" : "water", 3);
    }
    if (mask.finished) {
      this.advance(p);
      this.history = [];
    }
  }
  end(p: Point) {
    if (this.steps.index === 0 && this.drag && this.grid.drop(this.drag, p)) {
      this.drag.kind = "hidden";
      this.valid(p);
      if (this.items.every((o) => o.placed)) this.advance(p);
    }
    this.cancel();
    this.foam.last = this.brush.last = this.rinse.last = undefined;
    this.history = [];
  }
  scene(c: C, dt: number) {
    if (!this.cached) {
      this.cached = document.createElement("canvas");
      this.cached.width = 720;
      this.cached.height = 1240;
      const ctx = this.cached.getContext("2d")!;
      ctx.scale(2, 2);
      woven(ctx, 53, 175, 254, 266);
    }
    c.drawImage(this.cached, 0, 0, 360, 620);
    const s = this.steps.index;
    if (s <= 2) c.drawImage(this.dirt, 53, 175);
    if (s === 1) this.foam.draw(c, dt);
    if (s === 2) this.brush.draw(c, dt);
    if (s >= 3) this.rinse.draw(c, dt);
    if (s === 0) {
      at(c, 283, 492, () => {
        path(c, "M-24 -20 L24 -20 L18 22 Q0 30 -18 22Z", "#a6b8a5");
        ellipse(c, 0, -20, 24, 7, "#697e70", "#657466");
        for (let i = -12; i <= 12; i += 8)
          line(c, i, -10, i * 0.8, 17, "#d0d6b7", 2);
      });
      this.objects(c, (o) =>
        at(
          c,
          0,
          0,
          () => {
            path(c, "M-17 9 Q-19 -15 19 -11 Q17 12 -17 9Z", "#b38658");
            line(c, -19, 13, 16, -9, "#815d46");
            for (let i = -8; i < 11; i += 6)
              line(c, i, 4 - i * 0.6, i - 1, -5 - i * 0.55, "#d5aa75", 1);
          },
          o.id * 0.79,
        ),
      );
    } else if (s < 4) {
      const p = this.down && this.pointer ? this.pointer : P(180, 503);
      at(c, p.x, p.y, () => {
        if (s === 2) {
          ellipse(c, 0, 0, 22, 19, "#859d95", "#615f55");
          ellipse(c, 0, -3, 16, 13, "#d9bd95");
          line(c, 0, -1, 18, -21, "#8d7f72", 7);
        } else {
          box(c, -10, -9, 20, 31, 6, s === 1 ? "#d6ac90" : "#95b8af");
          path(c, "M-7 -10 L-7 -19 L14 -19 L18 -12 L4 -10Z", "#8c8877");
          if (this.down)
            for (let i = 0; i < 4; i++)
              line(c, 13, -16, 24 + i * 2, -21 - i * 4, "#d5e9db", 1);
        }
      });
    }
    label(c, "T I S S A G E", 180, 130, 10, "#826a56");
  }
}
