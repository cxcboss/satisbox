import { seeded, shuffled } from "../core/mathUtils";
export class RuleSortEngine {
  order: number[];
  selected = -1;
  constructor(
    public cols: number,
    count: number,
    seed: string,
    public interchangeable = false,
  ) {
    this.order = shuffled(
      Array.from({ length: count }, (_, i) => i),
      seeded(seed),
    );
    if (this.correct) this.order.reverse();
  }
  swap(a: number, b: number) {
    if (a === b || Math.min(a, b) < 0 || Math.max(a, b) >= this.order.length)
      return false;
    [this.order[a], this.order[b]] = [this.order[b], this.order[a]];
    return true;
  }
  row(r: number) {
    const arr = this.order.slice(r * this.cols, (r + 1) * this.cols);
    return arr.every(
      (v, k) =>
        v % this.cols === k &&
        Math.floor(v / this.cols) ===
          (this.interchangeable ? Math.floor(arr[0] / this.cols) : r),
    );
  }
  get correct() {
    return Array.from(
      { length: Math.ceil(this.order.length / this.cols) },
      (_, i) => this.row(i),
    ).every(Boolean);
  }
}
