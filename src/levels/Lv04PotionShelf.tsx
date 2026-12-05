import { Level, P } from "./types";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
import { RuleSortEngine } from "../engines/RuleSortEngine";
import {
  at,
  bottle,
  box,
  ellipse,
  flower,
  grad,
  label,
  line,
  palettes,
  sprig,
  wood,
  type C,
} from "../core/art";
import { dist, seeded, type Point } from "../core/mathUtils";
export default class Potion extends Level {
  name = "彩虹药水架";
  theme = "potion";
  steps = new MultiStepRestoreEngine(["同色一层 · 从矮到高"]);
  sort: RuleSortEngine;
  source = -1;
  tile = false;
  shift: { a: number; b: number; time: number } | null = null;
  constructor(date?: string) {
    super();
    this.sort = new RuleSortEngine(4, 12, date || "apothecary", !date);
    if (date) {
      this.tile = seeded(date)() > 0.5;
      this.name = this.tile ? "今日色谱" : "今日药水";
      this.steps = new MultiStepRestoreEngine([
        this.tile ? "循色渐深 · 排好色样" : "同色一层 · 从矮到高",
      ]);
    }
  }
  pos(i: number) {
    return P(73 + (i % 4) * 71, 210 + Math.floor(i / 4) * 113);
  }
  index(p: Point) {
    return this.sort.order.findIndex((_, i) => {
      const a = this.pos(i);
      return Math.abs(a.x - p.x) < 32 && p.y > a.y - 57 && p.y < a.y + 28;
    });
  }
  get progress() {
    return (
      this.sort.order.filter((v, i) =>
        this.sort.interchangeable
          ? v % 4 === i % 4 &&
            Math.floor(v / 4) === Math.floor(this.sort.order[i - (i % 4)] / 4)
          : v === i,
      ).length / 12
    );
  }
  get hint() {
    let i = this.sort.order.findIndex((v, k) => v !== k);
    return { from: this.pos(this.sort.order.indexOf(i)), to: this.pos(i) };
  }
  begin(p: Point, offset: number) {
    super.begin(p, offset);
    this.source = this.index(p);
  }
  end(p: Point) {
    const i = this.index(p);
    let a = this.source,
      b = i;
    if (a === i && i >= 0) {
      if (this.sort.selected < 0) {
        this.sort.selected = i;
        this.cancel();
        return;
      }
      a = this.sort.selected;
    }
    if (this.sort.swap(a, b)) {
      this.shift = { a, b, time: this.time };
      this.valid(p);
      if (this.sort.row(Math.floor(b / 4)))
        this.particles.burst(p.x, p.y + 20, "ring");
      if (this.sort.correct) this.finish();
    }
    this.sort.selected = -1;
    this.source = -1;
    this.cancel();
  }
  scene(c: C) {
    wood(c, 24, 102, 312, 404, true);
    box(
      c,
      38,
      120,
      284,
      370,
      9,
      grad(c, 38, 120, "#b6ab85", "#d4ba91", 270, 370),
      "#795e48",
    );
    for (let i = 0; i < 3; i++) {
      const y = 238 + i * 113;
      wood(c, 25, y, 310, 15);
      if (this.sort.row(i)) {
        c.save();
        c.shadowColor = "#f3c66d";
        c.shadowBlur = 13;
        line(c, 35, y + 2, 324, y + 2, "#f0c982", 3);
        c.restore();
      }
      if (!this.sort.interchangeable) ellipse(c, 44, y - 11, 4, 4, palettes[i]);
    }
    const draw = (i: number) => {
      const id = this.sort.order[i],
        p = this.pos(i);
      if (
        this.shift &&
        this.time - this.shift.time < 0.25 &&
        (i === this.shift.a || i === this.shift.b)
      ) {
        const q = this.pos(i === this.shift.a ? this.shift.b : this.shift.a),
          k = (1 - (this.time - this.shift.time) / 0.25) ** 2;
        p.x += (q.x - p.x) * k;
        p.y += (q.y - p.y) * k;
      }
      if (
        this.source === i &&
        this.pointer &&
        this.down &&
        dist(this.down, this.pointer) > 5
      ) {
        ellipse(c, this.pointer.x, this.pointer.y, 17, 5, "#67574955");
        p.x = this.pointer.x;
        p.y = this.pointer.y - this.offset;
      }
      const wave = this.done
        ? Math.sin(Math.max(0, this.time - this.celebration - i * 0.035) * 18) *
          0.09
        : 0;
      at(
        c,
        p.x,
        p.y,
        () => {
          if (this.sort.selected === i) ellipse(c, 0, 21, 23, 5, "#edc275");
          if (this.tile) {
            box(c, -24, -40, 48, 61, 4, "#f3e5c6");
            box(
              c,
              -19,
              -35,
              38,
              37,
              1,
              [
                "#deada1",
                "#ce9389",
                "#b97874",
                "#a16164",
                "#bccbb6",
                "#a5bba4",
                "#8aa590",
                "#718e7d",
                "#c8c1ce",
                "#b3a7bd",
                "#988da6",
                "#83798e",
              ][id],
              "",
            );
            label(c, String((id % 4) + 1).padStart(2, "0"), 0, 12, 9);
          } else bottle(c, id);
        },
        wave,
      );
    };
    this.sort.order.forEach((_, i) => {
      if (i !== this.source) draw(i);
    });
    if (this.source >= 0) draw(this.source);
    sprig(c, 319, 127, -0.55, 0.52);
    flower(c, 44, 112, 0.65);
    at(c, 79, 113, () => {
      for (let i = 0; i < 3; i++) ellipse(c, i * 4, 0, 1.1, 1.1, "#cba575");
    });
  }
}
