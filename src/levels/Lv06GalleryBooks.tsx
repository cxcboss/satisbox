import { Level, P } from "./types";
import { AlignCalibrateEngine } from "../engines/AlignCalibrateEngine";
import { RuleSortEngine } from "../engines/RuleSortEngine";
import { MultiStepRestoreEngine } from "../engines/MultiStepRestoreEngine";
import {
  at,
  box,
  ellipse,
  grad,
  landscape,
  line,
  path,
  wood,
  type C,
} from "../core/art";
import { dist, type Point } from "../core/mathUtils";
const frames = [P(104, 176), P(252, 176), P(104, 284), P(252, 284)],
  bookPos = (i: number) => P(67 + i * 38, 430);
export default class Gallery extends Level {
  name = "山脊画廊";
  theme = "gallery";
  steps = new MultiStepRestoreEngine(["沿弧线调平", "推齐书脊", "接上山脊线"]);
  align = new AlignCalibrateEngine(
    [-18, 14, -13, 19],
    [P(0, 0), P(-10, 7), P(9, -8), P(0, 0)],
  );
  sort = new RuleSortEngine(6, 6, "mountains");
  out = new Set([0, 2, 4]);
  active = -1;
  angle = 0;
  startAngle = 0;
  source = -1;
  translating = false;
  origin = P(0, 0);
  center(i: number) {
    const p = frames[i],
      o = this.align.offsets[i];
    return P(p.x + o.x, p.y + o.y);
  }
  get progress() {
    return (
      (this.align.locked.size / 4 +
        (3 - this.out.size) / 3 +
        this.sort.order.filter((v, i) => v === i).length / 6) /
      3
    );
  }
  get hint() {
    if (this.steps.index === 0) {
      const i = this.align.angles.findIndex(
          (_, k) => !this.align.locked.has(k),
        ),
        p = this.center(i);
      if (this.align.angles[i] === 0) return { from: p, to: frames[i] };
      return {
        from: P(
          p.x - Math.sin((this.align.angles[i] * Math.PI) / 180) * 36,
          p.y + 37,
        ),
        to: P(p.x, p.y + 37),
      };
    }
    if (this.steps.index === 1) {
      const p = bookPos([...this.out][0]);
      return { from: p, to: p };
    }
    const i = this.sort.order.findIndex((v, i) => v !== i);
    return { from: bookPos(this.sort.order.indexOf(i)), to: bookPos(i) };
  }
  begin(p: Point, offset: number) {
    super.begin(p, offset);
    if (this.steps.index === 0) {
      this.active = frames.findIndex((_, i) => {
        const q = this.center(i);
        return (
          Math.abs(p.x - q.x) < 55 &&
          Math.abs(p.y - q.y) < 53 &&
          !this.align.locked.has(i)
        );
      });
      if (this.active >= 0) {
        const q = this.center(this.active);
        this.translating = p.y < q.y + 27;
        this.origin = { ...this.align.offsets[this.active] };
        this.angle = this.align.angles[this.active];
        this.startAngle = Math.atan2(p.y - q.y, p.x - q.x);
      }
    } else this.source = this.book(p);
  }
  book(p: Point) {
    return p.y >= 380 && p.y <= 493 ? Math.round((p.x - 67) / 38) : -1;
  }
  move(p: Point) {
    super.move(p);
    if (this.active >= 0) {
      if (this.translating && this.down) {
        this.align.translate(
          this.active,
          this.origin.x + p.x - this.down.x,
          this.origin.y + p.y - this.down.y,
        );
        return;
      }
      const q = this.center(this.active);
      let a =
        this.angle +
        ((Math.atan2(p.y - q.y, p.x - q.x) - this.startAngle) * 180) / Math.PI;
      this.align.rotate(this.active, a);
    }
  }
  end(p: Point) {
    if (this.active >= 0) {
      const i = this.active;
      if (this.down && dist(this.down, p) > 3 && this.align.release(i)) {
        this.valid(p);
        if (this.align.correct) this.advance(p);
      }
      this.active = -1;
    } else if (
      this.steps.index === 1 &&
      this.source === this.book(p) &&
      this.out.delete(this.source)
    ) {
      this.valid(p);
      if (!this.out.size) this.advance(p);
    } else if (
      this.steps.index === 2 &&
      this.sort.swap(this.source, this.book(p))
    ) {
      this.valid(p);
      if (this.sort.correct) this.finish();
    }
    this.cancel();
  }
  scene(c: C) {
    frames.forEach((p, i) => {
      const a = this.align.angles[i];
      c.save();
      c.setLineDash([4, 4]);
      line(c, p.x - 58, p.y + 30, p.x + 58, p.y + 30, "#bc965a", 1.2);
      c.restore();
      if (!this.align.locked.has(i)) {
        c.save();
        c.setLineDash([3, 5]);
        c.strokeStyle = "#be9b67";
        c.strokeRect(p.x - 45, p.y - 35, 90, 70);
        c.restore();
      }
      const center = this.center(i);
      at(
        c,
        center.x,
        center.y,
        () => {
          box(
            c,
            -45,
            -35,
            90,
            70,
            3,
            grad(c, -45, -35, "#d2a76e", "#986c51"),
            "#79634e",
            2,
          );
          box(c, -39, -29, 78, 58, 2, "#f2dec0", "#a38260");
          landscape(c, -33, -23, 66, 46, i);
          if (a !== 0) {
            path(c, "M-19 36 Q0 47 19 36", "", "#ae8656", 1.5);
            ellipse(c, 0, 41, 4, 4, "#e5b85c", "#9a754b");
          }
        },
        (a * Math.PI) / 180,
      );
    });
    wood(c, 34, 474, 292, 16);
    this.sort.order.forEach((id, i) => {
      const p = bookPos(i),
        dy = this.out.has(i) ? 12 : 0;
      at(c, p.x, p.y + dy, () => {
        box(
          c,
          -18,
          -46,
          36,
          88,
          2,
          ["#b27d6b", "#899f90", "#b49a73", "#9b8c96", "#95a7a1", "#c29882"][
            id
          ],
        );
        for (const y of [-37, 33]) line(c, -15, y, 15, y, "#e1c7a0", 1.5);
        const height = [13, 2, -14, -23, -10, 4, 12];
        path(
          c,
          "M-17 " + height[id] + " L17 " + height[id + 1] + " L17 24 L-17 24Z",
          "#71877b",
          "",
        );
        line(c, -17, height[id], 17, height[id + 1], "#edd5ab", 2.5);
        line(c, -13, -42, -13, 36, "#efd9b255", 1);
      });
    });
  }
}
