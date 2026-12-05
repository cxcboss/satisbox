import { Level, P } from "./types";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
import { piece } from "../engines/GridSnapEngine";
import {
  at,
  box,
  ellipse,
  grad,
  landscape,
  line,
  path,
  sprig,
  stitch,
  wood,
  type C,
} from "../core/art";
import { audio } from "../core/AudioEngine";
import { dist, type Point } from "../core/mathUtils";
export default class Desk extends Level {
  name = "深夜书桌";
  theme = "desk";
  steps = new MultiStepRestoreEngine(["清理桌面", "文具归位", "点亮台灯"]);
  lit = false;
  constructor() {
    super();
    this.items = [
      piece("paper", 0, 87, 315, 34, 34, 290, 492),
      piece("can", 1, 235, 364, 33, 51, 290, 492),
      piece("paper", 2, 152, 391, 33, 34, 290, 492),
    ];
  }
  get progress() {
    return this.steps.index === 0
      ? this.items.filter((o) => o.placed).length / 9
      : (1 + this.items.filter((o) => o.placed).length / 5 + Number(this.lit)) /
          3;
  }
  get hint() {
    return this.steps.index === 2
      ? { from: P(268, 258), to: P(268, 258) }
      : super.hint;
  }
  begin(p: Point, offset: number) {
    super.begin(p, offset);
    if (this.steps.index === 2 && dist(p, P(268, 258)) < 22) {
      this.lit = true;
      audio.playSwitch();
      this.valid(p, "switch");
      this.advance(p);
    }
  }
  end(p: Point) {
    const o = this.drag;
    if (!o) {
      this.cancel();
      return;
    }
    if (o.kind === "book" && this.down && dist(this.down, p) < 4) {
      this.grid.rotate(o);
      this.cancel();
      return;
    }
    if (this.grid.drop(o, p)) {
      this.valid(p);
      if (this.steps.index === 0) o.kind = "hidden";
      if (this.items.every((v) => v.placed)) {
        this.advance(p);
        if (this.steps.index === 1) {
          this.items = [0, 1, 2].map((i) =>
            piece(
              "pencil",
              i,
              53 + i * 30,
              345 + i * 14,
              18,
              58,
              77 + i * 8,
              237,
            ),
          );
          this.items.push(
            piece("phones", 3, 150, 479, 55, 55, 154, 237),
            piece("book", 4, 218, 426, 74, 55, 219, 338),
          );
          this.items[4].angle = 270;
        }
      }
    }
    this.cancel();
  }
  scene(c: C) {
    box(c, 54, 98, 152, 104, 3, "#71685c");
    landscape(c, 60, 104, 140, 92, 3);
    line(c, 130, 104, 130, 196, "#8e8776", 3);
    line(c, 60, 144, 200, 144, "#8e8776", 3);
    wood(c, 18, 275, 324, 169, true);
    box(c, 23, 428, 314, 19, 5, "#786251");
    for (const x of [33, 309]) box(c, x, 445, 12, 52, 2, "#735f51");
    at(c, 271, 222, () => {
      ellipse(c, 0, 40, 29, 7, "#9b8e73");
      line(c, 0, 37, 0, -22, "#978d75", 6);
      line(c, 0, -22, -17, -50, "#a59b80", 6);
      path(
        c,
        "M-32 -59 Q-15 -72 -6 -54 L6 -38 Q-15 -29 -42 -37Z",
        this.lit ? "#d9b77e" : "#9e9780",
      );
      ellipse(c, -18, -37, 23, 4, this.lit ? "#ffdda0" : "#b5a68b");
      ellipse(c, -3, 36, 6, 3, this.lit ? "#e8bc70" : "#d9b78a");
    });
    path(c, "M65 241 L100 241 L96 275 L70 275Z", "#ac9e82");
    ellipse(c, 83, 240, 17, 5, "#635f53");
    line(c, 153, 272, 153, 216, "#957c61", 5);
    line(c, 136, 216, 170, 216, "#b79b76", 5);
    ellipse(c, 153, 274, 17, 4, "#998167");
    box(c, 178, 306, 82, 65, 6, "#a18970", "#aa9074", 1);
    stitch(c, 182, 310, 74, 57, 4, "#c3ab84");
    path(c, "M269 476 L311 476 L305 517 L275 517Z", "#7b8d82");
    ellipse(c, 290, 476, 21, 6, "#555d56");
    if (this.steps.index === 1) {
      c.save();
      c.setLineDash([3, 4]);
      c.strokeStyle = "#d3ba8a";
      c.strokeRect(181, 308, 77, 60);
      c.restore();
    }
    this.objects(c, (o) => {
      switch (o.kind) {
        case "paper":
          path(
            c,
            "M-14 -6 L-5 -15 L8 -13 L17 -2 L12 11 L-3 15 L-15 7Z",
            "#d0c6ad",
          );
          path(c, "M-11 -5 L-2 0 L2 -9 M-2 0 L5 8 L12 4", "", "#a3967e", 1);
          break;
        case "can":
          box(c, -12, -19, 24, 38, 4, "#a78b78");
          ellipse(c, 0, -18, 12, 4, "#b9b9a4");
          ellipse(c, 2, -18, 4, 1.7, "#726e60");
          path(c, "M-12 -2 Q0 -8 12 -3 L12 4 Q0 -1 -12 6Z", "#cebd99", "");
          break;
        case "pencil":
          box(c, -3, -25, 6, 45, 1, ["#b78474", "#97a995", "#c4ae78"][o.id]);
          path(c, "M-3 20 L0 29 L3 20Z", "#cfb391");
          break;
        case "phones":
          path(c, "M-22 12 Q-30 -29 0 -28 Q30 -29 22 12", "", "#746960", 7);
          for (const x of [-22, 22]) box(c, x - 6, -1, 12, 23, 5, "#b4987b");
          break;
        case "book":
          box(c, -36, -25, 72, 51, 4, "#a2afa0");
          line(c, -28, -24, -28, 25, "#788876", 2);
          sprig(c, 4, 13, 0.28, 0.4);
          break;
      }
    });
    if (this.lit) {
      const g = c.createRadialGradient(248, 211, 6, 221, 315, 250);
      g.addColorStop(0, "#ffd28899");
      g.addColorStop(1, "#ffc37300");
      c.fillStyle = g;
      c.fillRect(0, 80, 360, 490);
    } else {
      c.fillStyle = "#403e4d26";
      c.fillRect(0, 80, 360, 490);
    }
  }
}
