import { bouquet, rose } from "../core/botanical";
import { Level, P } from "./types";
import { piece } from "../engines/GridSnapEngine";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
import {
  at,
  box,
  cosmetic,
  ellipse,
  fabric,
  flower,
  grad,
  label,
  line,
  path,
  sprig,
  stitch,
  type C,
} from "../core/art";
import { dist, type Point } from "../core/mathUtils";
const layout = [
  [65, 290, 26, 62],
  [127, 286, 54, 51],
  [210, 285, 64, 44],
  [300, 291, 35, 74],
  [64, 368, 37, 58],
  [120, 367, 38, 54],
  [177, 365, 36, 63],
  [225, 368, 23, 75],
  [272, 371, 45, 69],
  [314, 370, 50, 40],
];
export default class Makeup extends Level {
  name = "强迫症化妆包";
  theme = "makeup";
  steps = new MultiStepRestoreEngine(["合盖 · 归位"]);
  capped = false;
  alreadyPacked = 6;
  constructor(fullSet = false) {
    super();
    const loose: Record<number, number[]> = {
      0: [81, 498],
      1: [166, 513],
      3: [239, 501],
      6: [295, 505],
    };
    if (fullSet) {
      this.alreadyPacked = 0;
      layout.forEach((_, i) => {
        loose[i] = [54 + (i % 5) * 61, 470 + Math.floor(i / 5) * 67];
      });
    }
    this.items = layout.map(([x, y, w, h], i) =>
      piece(
        "makeup",
        i,
        loose[i]?.[0] ?? x,
        loose[i]?.[1] ?? y,
        w,
        h,
        x,
        y,
        !loose[i],
      ),
    );
    this.items.push(
      piece(
        "cap",
        10,
        fullSet ? 322 : 49,
        fullSet ? 441 : 471,
        25,
        30,
        loose[0][0],
        loose[0][1],
      ),
    );
  }
  get hint() {
    if (!this.capped) return { from: this.items[10], to: this.items[0] };
    return super.hint;
  }
  get progress() {
    return (
      (this.items.filter((o) => o.placed).length - this.alreadyPacked) /
      (11 - this.alreadyPacked)
    );
  }
  end(p: Point) {
    const o = this.drag;
    if (o?.id === 10) {
      if (this.grid.merge(o, this.items[0], p)) {
        this.capped = true;
        o.kind = "hidden";
        this.valid(p);
      } else o.returning = true;
      this.cancel();
      return;
    }
    if (o?.id === 0 && !this.capped) {
      o.returning = true;
      this.hintNow();
      this.cancel();
      return;
    }
    if (o && this.down && dist(p, this.down) < 4 && o.angle === 0) {
      this.grid.rotate(o);
      this.cancel();
      return;
    }
    super.end(p);
  }
  scene(c: C) {
    at(c, 179, 173, () => {
      box(c, -156, -85, 312, 171, 27, "#976d59");
      box(
        c,
        -153,
        -86,
        306,
        163,
        26,
        grad(c, -150, -88, "#dfad97", "#be8474", 220, 130),
      );
      stitch(c, -146, -79, 292, 150, 21);
      box(c, -134, -67, 268, 129, 18, "#a77c70");
      fabric(c, -129, -62, 258, 119, "#e6c6ae");
      box(
        c,
        -112,
        -48,
        224,
        92,
        33,
        grad(c, -110, -48, "#f0e7cf", "#bbccc0", 204, 98),
        "#9c8570",
        2,
      );
      c.save();
      c.beginPath();
      c.roundRect(-108, -44, 216, 84, 29);
      c.clip();
      for (let i = 0; i < 3; i++) {
        c.fillStyle = "#f9f2d733";
        c.beginPath();
        c.moveTo(-110 + i * 70, 45);
        c.lineTo(-51 + i * 70, -46);
        c.lineTo(-26 + i * 70, -46);
        c.lineTo(-86 + i * 70, 45);
        c.fill();
      }
      sprig(c, 109, 44, -0.48, 0.89, "#a2b4a1");
      c.restore();
      bouquet(c, -74, 22, 0.76);
      bouquet(c, 78, 25, 0.7, -1);
      path(c, "M-34 -23 Q0 -34 34 -23 M-29 28 Q0 34 29 28", "", "#b8a27c", 0.9);
      label(c, "FLEUR", 0, -3, 19, "#766c59", "italic");
      label(c, "A T E L I E R", 0, 16, 7, "#80715e");
      flower(c, -101, 39, 0.7);
      flower(c, -88, 42, 0.42);
      for (const xx of [-138, 138])
        for (const yy of [-65, 58]) {
          ellipse(c, xx, yy, 2.8, 2.8, "#bc956b", "#946e52", 0.7);
          line(c, xx - 1, yy - 1, xx + 1, yy + 1, "#edd3a5", 0.8);
        }
    });
    box(c, 12, 243, 336, 185, 24, "#9b715f");
    box(
      c,
      12,
      236,
      336,
      183,
      24,
      grad(c, 12, 236, "#e5af94", "#c88c77", 290, 160),
      "#795e4d",
      2.5,
    );
    stitch(c, 18, 242, 324, 170, 19);
    box(c, 24, 252, 312, 150, 16, "#b68d7b", "#ad806c", 1);
    for (const o of this.items.slice(0, 10)) {
      const w = o.w + 2,
        h = o.h + 4;
      box(
        c,
        o.target.x - w / 2,
        o.target.y - h / 2,
        w,
        h,
        Math.min(13, w / 3),
        grad(c, o.target.x - 15, o.target.y - 20, "#a87e71", "#d4ab94", 32, 52),
        "#a77d6d",
        1.3,
      );
      if (!o.placed) {
        c.save();
        c.globalAlpha = 0.2;
        at(c, o.target.x, o.target.y, () => cosmetic(c, o.id));
        c.restore();
      }
    }
    for (const x of [68, 273])
      box(
        c,
        x - 12,
        234,
        24,
        11,
        3,
        grad(c, x, 234, "#f5d798", "#bd8c55"),
        "#8c6b4e",
      );
    box(c, 154, 407, 52, 16, 6, "#d2a36b", "#946e50");
    ellipse(c, 180, 415, 5, 3, "#86674d");
    this.tray(c, "", "");
    rose(c, 330, 451, 7);
    path(
      c,
      "M327 454 Q343 464 335 476 L329 470 L325 471 Q334 465 327 454Z",
      "#cba08c",
      "#a17d6c",
      0.8,
    );
    this.objects(c, (o) => {
      cosmetic(c, o.id, this.capped);
      if (o.id === 10 || (o.id === 0 && this.capped)) {
        at(c, 0, o.id === 10 ? -1 : -16, () => {
          path(c, "M-5 1 Q0 -6 5 1 Q0 8 -5 1Z", "", "#c19366", 0.8);
          ellipse(c, 0, 1, 1.4, 1.4, "#e3bd89");
        });
      }
    });
    if (this.capped && this.time - this.lastValid < 0.4)
      path(c, "M72 465 Q84 458 88 466", "", "#edc478", 2);
  }
}
