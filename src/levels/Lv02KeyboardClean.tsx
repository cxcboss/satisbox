import { Level, P } from "./types";
import { piece } from "../engines/GridSnapEngine";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
import { ScratchCleanEngine } from "../engines/ScratchCleanEngine";
import {
  at,
  box,
  ellipse,
  grad,
  key,
  label,
  line,
  path,
  stitch,
  type C,
} from "../core/art";
import { audio } from "../core/AudioEngine";
import { dist, seeded, type Point } from "../core/mathUtils";
const keys = "1234QWERASDF".split(""),
  pos = (i: number) => P(81 + (i % 4) * 65, 240 + Math.floor(i / 4) * 51),
  spare = (i: number) => P(56 + (i % 6) * 50, 460 + Math.floor(i / 6) * 47);
export default class Keyboard extends Level {
  name = "机械键盘";
  theme = "keys";
  steps = new MultiStepRestoreEngine([
    "拔掉旧键帽",
    "刷净碎屑",
    "装回新键帽",
    "试敲三下",
  ]);
  pull = -1;
  removed = new Set<number>();
  hits = 0;
  flash = -1;
  mask = new ScratchCleanEngine(49, 213, 262, 153, 25);
  constructor() {
    super();
    const c = this.mask.ctx;
    c.fillStyle = "#978f78";
    c.fillRect(0, 0, 262, 153);
    const rng = seeded("crumbs");
    for (let i = 0; i < 600; i++) {
      let x = rng() * 262,
        y = rng() * 153;
      ellipse(
        c,
        x,
        y,
        1 + rng() * 3,
        1 + rng() * 2,
        ["#d8b578", "#716e61", "#b7a78b"][i % 3],
      );
    }
  }
  get progress() {
    return (
      (this.steps.index +
        [
          this.removed.size / 12,
          this.mask.progress,
          this.items.filter((o) => o.placed).length / 12,
          this.hits / 3,
        ][Math.min(3, this.steps.index)]) /
      4
    );
  }
  get hint() {
    const s = this.steps.index;
    if (s === 0) {
      const p = pos(keys.findIndex((_, i) => !this.removed.has(i)));
      return { from: p, to: P(p.x, p.y - 25) };
    }
    if (s === 1) return { from: P(75, 235), to: P(265, 333) };
    if (s === 3) return { from: pos(6), to: pos(6) };
    return super.hint;
  }
  begin(p: Point, offset: number) {
    super.begin(p, offset);
    const i = keys.findIndex((_, i) => dist(pos(i), p) < 26);
    if (i < 0) return;
    if (this.steps.index === 0 && !this.removed.has(i)) {
      this.pull = i;
      audio.playPickup();
    } else if (this.steps.index === 3) {
      this.flash = i;
      this.hits++;
      this.valid(p, "key");
      if (this.hits === 3) this.advance(p);
    }
  }
  move(p: Point) {
    super.move(p);
    if (
      this.steps.index === 0 &&
      this.pull >= 0 &&
      this.down &&
      this.down.y - p.y >= 12 &&
      Math.abs(this.down.x - p.x) < 25
    ) {
      this.removed.add(this.pull);
      this.pull = -1;
      this.valid(p, "key");
      if (this.removed.size === 12) {
        this.advance(p);
        this.down = undefined;
      }
      return;
    }
    if (this.steps.index === 1 && this.down) {
      if (this.mask.paint(p)) {
        this.valid(p, "rub");
        audio.updateScrub(9);
      }
      if (this.mask.finished) {
        this.advance(p);
        this.items = keys.map((_, i) =>
          piece("key", i, spare(i).x, spare(i).y, 38, 34, pos(i).x, pos(i).y),
        );
      }
    }
  }
  end(p: Point) {
    this.pull = -1;
    if (this.steps.index === 2 && this.drag) {
      if (this.grid.drop(this.drag, p)) {
        this.valid(p, "key");
        if (this.items.every((o) => o.placed)) this.advance(p);
      }
    }
    this.mask.last = undefined;
    this.cancel();
  }
  scene(c: C, dt: number) {
    path(
      c,
      "M214 191 C278 154 172 120 217 100 S283 101 266 66",
      "",
      "#746e5e",
      6,
    );
    path(
      c,
      "M213 190 C277 153 171 119 216 99 S282 100 265 65",
      "",
      "#c5b9a1",
      3,
    );
    box(c, 28, 174, 304, 225, 21, "#86968b");
    box(
      c,
      28,
      167,
      304,
      224,
      21,
      grad(c, 28, 167, "#e6e1ca", "#becbb8", 300, 230),
    );
    stitch(c, 34, 173, 292, 212, 16, "#92a18d");
    label(c, "C L O V E R   ·   1 2", 130, 193, 10);
    for (let i = 0; i < 3; i++)
      ellipse(
        c,
        264 + 13 * i,
        193,
        3,
        3,
        this.steps.index >= 3 ? "#e4bc71" : "#9d9d87",
      );
    box(c, 45, 208, 270, 162, 9, "#7a8579");
    keys.forEach((k, i) => {
      const p = pos(i);
      box(c, p.x - 14, p.y - 14, 28, 28, 3, "#9db5a2");
      box(c, p.x - 5, p.y - 6, 10, 12, 2, "#cf9f88");
      label(c, k, p.x, p.y + 17, 8, "#eee4c7");
    });
    if (this.steps.index <= 1) this.mask.draw(c, dt);
    keys.forEach((k, i) => {
      const p = pos(i);
      if (this.steps.index === 0 && !this.removed.has(i))
        at(
          c,
          p.x,
          p.y -
            (this.pull === i && this.down && this.pointer
              ? Math.max(0, Math.min(12, this.down.y - this.pointer.y))
              : 0),
          () => key(c, k, "#a5a59a", true),
        );
      if (this.steps.index >= 3)
        at(
          c,
          p.x,
          p.y + (this.flash === i && this.time - this.lastValid < 0.16 ? 3 : 0),
          () => {
            c.shadowColor = ["#f7c78c", "#a4cbab", "#d2a3bd"][i % 3];
            c.shadowBlur = 11;
            key(c, k, ["#d9baa8", "#c6d4b9", "#e2caa1", "#b5cbca"][i % 4]);
          },
        );
    });
    if (this.steps.index < 3)
      this.objects(c, (o) =>
        key(
          c,
          keys[o.id],
          ["#d9baa8", "#c6d4b9", "#e2caa1", "#b5cbca"][o.id % 4],
        ),
      );
    if (this.steps.index === 0) {
      this.removed.forEach((i) =>
        at(
          c,
          spare(i).x,
          spare(i).y,
          () => key(c, keys[i], "#aaa695", true),
          0.08 * ((i % 3) - 1),
        ),
      );
    }
    if (this.steps.index === 1) {
      at(c, this.pointer?.x ?? 180, this.pointer?.y ?? 480, () => {
        box(c, -14, -5, 28, 34, 4, "#bd9272");
        for (let i = -12; i <= 12; i += 3) line(c, i, 24, i, 34, "#74644d", 2);
      });
    }
  }
}
