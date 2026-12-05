import { clamp, type Point } from "../core/mathUtils";
export class ScratchCleanEngine {
  canvas = document.createElement("canvas");
  ctx = this.canvas.getContext("2d", { willReadFrequently: true })!;
  finished = false;
  progress = 0;
  fade = 1;
  last?: Point;
  constructor(
    public x: number,
    public y: number,
    public w: number,
    public h: number,
    public radius: number,
    public threshold = 0.93,
    public add = false,
  ) {
    this.canvas.width = w;
    this.canvas.height = h;
  }
  paint(p: Point, color = "#fff6e5") {
    const x = p.x - this.x,
      y = p.y - this.y;
    if (x < 0 || y < 0 || x > this.w || y > this.h) {
      this.last = undefined;
      return false;
    }
    if (this.finished) return false;
    const c = this.ctx;
    c.save();
    c.globalCompositeOperation = this.add ? "source-over" : "destination-out";
    c.lineWidth = this.radius * 2;
    c.lineCap = "round";
    c.strokeStyle = color;
    c.beginPath();
    c.moveTo(this.last?.x ?? x - 0.01, this.last?.y ?? y);
    c.lineTo(x, y);
    c.stroke();
    c.restore();
    this.last = { x, y };
    const pixels = c.getImageData(0, 0, this.w, this.h).data;
    let changed = 0,
      total = 0;
    for (let j = 3; j < this.h; j += 7)
      for (let i = 3; i < this.w; i += 7) {
        const a = pixels[(j * this.w + i) * 4 + 3];
        if (this.add ? a > 90 : a < 40) changed++;
        total++;
      }
    const prev = this.progress;
    this.progress = clamp(changed / total);
    this.finished = this.progress >= this.threshold;
    return this.progress > prev;
  }
  draw(c: CanvasRenderingContext2D, dt: number) {
    if (this.finished) this.fade = Math.max(0, this.fade - dt * 3.5);
    c.save();
    c.globalAlpha = this.add ? 1 : this.fade;
    c.drawImage(this.canvas, this.x, this.y);
    if (this.add && this.finished) {
      c.globalAlpha = 1 - this.fade;
      c.fillStyle = "#fff6e5";
      c.fillRect(this.x, this.y, this.w, this.h);
    }
    c.restore();
  }
}
