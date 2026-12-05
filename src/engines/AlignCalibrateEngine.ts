import { clamp, type Point } from "../core/mathUtils";
export class AlignCalibrateEngine {
  offsets: Point[];
  locked = new Set<number>();
  constructor(
    public angles: number[],
    offsets?: Point[],
  ) {
    this.offsets = angles.map((_, i) => offsets?.[i] ?? { x: 0, y: 0 });
  }
  rotate(i: number, angle: number) {
    if (!this.locked.has(i)) this.angles[i] = ((angle + 540) % 360) - 180;
  }
  translate(i: number, x: number, y: number) {
    if (!this.locked.has(i))
      this.offsets[i] = { x: clamp(x, -22, 22), y: clamp(y, -18, 18) };
  }
  release(i: number) {
    if (Math.abs(this.angles[i]) <= 4) this.angles[i] = 0;
    const off = this.offsets[i];
    if (Math.hypot(off.x, off.y) <= 6) this.offsets[i] = { x: 0, y: 0 };
    if (
      this.angles[i] === 0 &&
      this.offsets[i].x === 0 &&
      this.offsets[i].y === 0
    ) {
      this.locked.add(i);
      return true;
    }
    return false;
  }
  get correct() {
    return this.locked.size === this.angles.length;
  }
}
