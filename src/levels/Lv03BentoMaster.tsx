import { Level, P } from "./types";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
import { piece } from "../engines/GridSnapEngine";
import {
  at,
  box,
  ellipse,
  grad,
  ingredient,
  label,
  line,
  wood,
  type C,
} from "../core/art";
import { audio } from "../core/AudioEngine";
import { dist, seeded, type Point } from "../core/mathUtils";
const cuts = [115, 148, 205, 236],
  slots = [P(99, 269), P(146, 269), P(217, 286), P(264, 286), P(171, 335)];
export default class Bento extends Level {
  name = "日式便当";
  theme = "food";
  steps = new MultiStepRestoreEngine([
    "沿虚线切开",
    "铺饭 · 撒芝麻",
    "装进便当",
  ]);
  cut = 0;
  rice = 0;
  sesame = 0;
  offLine = false;
  begin(p: Point, offset: number) {
    super.begin(p, offset);
    this.offLine = false;
  }
  get progress() {
    return (
      (this.cut / 4 +
        (this.rice + this.sesame) / 6 +
        this.items.filter((o) => o.placed).length / 5) /
      3
    );
  }
  get hint() {
    if (this.steps.index === 0)
      return { from: P(cuts[this.cut], 242), to: P(cuts[this.cut], 322) };
    if (this.steps.index === 1) {
      const p = P(this.rice < 3 ? 113 : 248, 474);
      return { from: p, to: P(178, 307) };
    }
    return super.hint;
  }
  move(p: Point) {
    super.move(p);
    const a = this.down;
    if (
      this.steps.index === 0 &&
      a &&
      p.y > 248 &&
      p.y < 307 &&
      Math.abs(p.x - cuts[this.cut]) > 18
    )
      this.offLine = true;
    if (
      this.steps.index === 0 &&
      !this.offLine &&
      a &&
      Math.abs(a.x - cuts[this.cut]) < 17 &&
      Math.abs(p.x - cuts[this.cut]) < 18 &&
      Math.min(a.y, p.y) < 258 &&
      Math.max(a.y, p.y) > 298 &&
      Math.max(a.y, p.y) < 360
    ) {
      this.cut++;
      audio.playSlice();
      this.valid(p, "slice");
      this.down = undefined;
      if (this.cut === 4) this.advance(p);
    }
  }
  end(p: Point) {
    if (this.steps.index === 1 && this.down) {
      const source = this.rice < 3 ? P(113, 474) : P(248, 474);
      if (
        dist(source, this.down) < 39 &&
        p.x > 65 &&
        p.x < 295 &&
        p.y > 243 &&
        p.y < 371
      ) {
        if (this.rice < 3) this.rice++;
        else this.sesame++;
        this.valid(p);
        if (this.sesame === 3) {
          this.advance(p);
          this.items = slots.map((s, i) =>
            piece("food", i, 55 + i * 62, 485, 40, 40, s.x, s.y),
          );
        }
      }
      this.cancel();
      return;
    }
    super.end(p);
  }
  scene(c: C) {
    if (this.steps.index === 0) {
      wood(c, 28, 203, 304, 154);
      box(c, 41, 219, 278, 124, 12, "#d2aa7d", "#af825c");
      at(c, 132, 280, () => ingredient(c, 0), 0, 2.1, 1.7);
      at(c, 221, 280, () => ingredient(c, 2), Math.PI / 2, 1.5);
      for (let i = 0; i < this.cut; i++) {
        line(c, cuts[i] + 1, 264, cuts[i] + 1, 292, "#f2d4a1", 2);
      }
      for (let i = 0; i < 4; i++) {
        c.save();
        c.setLineDash(i < this.cut ? [] : [4, 4]);
        line(
          c,
          cuts[i],
          241,
          cuts[i],
          320,
          i < this.cut ? "#996b48" : "#fff2c8",
          i === this.cut ? 2.8 : 1.5,
        );
        c.restore();
      }
      wood(c, 162, 462, 116, 12);
      box(
        c,
        76,
        447,
        90,
        28,
        4,
        grad(c, 80, 444, "#e2e7d7", "#a9b8ab"),
        "#8f9789",
      );
      for (const y of [401, 407]) {
        line(c, 64, y, 194, y - 16, "#a8805e", 3);
        line(c, 65, y - 1, 185, y - 16, "#e1be8e", 1);
      }
      return;
    }
    box(c, 34, 210, 292, 186, 28, "#93584b");
    box(c, 33, 200, 294, 187, 28, grad(c, 33, 200, "#ce8d73", "#a65e56"));
    box(c, 46, 216, 268, 154, 17, "#ead4aa", "#875c47");
    const rng = seeded("rice");
    for (let i = 0; i < this.rice * 130; i++) {
      let x = 59 + rng() * 240,
        y = 231 + rng() * 124;
      at(
        c,
        x,
        y,
        () => ellipse(c, 0, 0, 3.9, 2.2, "#f6e9c9", "#cfb98f", 0.5),
        rng() * 3,
      );
    }
    for (let i = 0; i < this.sesame * 20; i++)
      ellipse(c, 60 + rng() * 237, 235 + rng() * 119, 1.3, 2, "#655b4a");
    if (this.steps.index === 1) {
      for (const [x, s] of [
        [113, "米"],
        [248, "芝麻"],
      ] as const) {
        ellipse(c, x, 474, 37, 24, "#9bae9a", "#766e58");
        ellipse(
          c,
          x,
          468,
          34,
          19,
          x === 113 ? "#f4e6c6" : "#968875",
          inkColor(),
        );
        label(c, s, x, 472, 12);
      }
      if (this.down && this.pointer)
        ellipse(
          c,
          this.pointer.x,
          this.pointer.y - this.offset,
          14,
          8,
          this.rice < 3 ? "#f4e8cc" : "#8b806d",
        );
    } else {
      slots.forEach((s, i) => {
        c.save();
        c.globalAlpha = 0.24;
        at(c, s.x, s.y, () => ingredient(c, i));
        c.restore();
      });
      this.objects(c, (o) => ingredient(c, o.id));
    }
  }
}
function inkColor() {
  return "#89765f";
}
