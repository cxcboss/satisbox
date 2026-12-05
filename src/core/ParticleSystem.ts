export class ParticleSystem {
  bits: {
    x: number;
    y: number;
    dx: number;
    dy: number;
    life: number;
    color: string;
    kind: string;
  }[] = [];
  burst(x: number, y: number, kind = "star", n = 13) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28,
        v = 20 + Math.random() * 83;
      this.bits.push({
        x,
        y,
        dx: Math.cos(a) * v,
        dy: Math.sin(a) * v - 20,
        life: 0.55 + Math.random() * 0.3,
        color: ["#ffcd80", "#fff4c5", "#a6cbb1", "#eaa899"][i % 4],
        kind,
      });
    }
  }
  draw(c: CanvasRenderingContext2D, dt: number) {
    this.bits = this.bits.filter((v) => v.life > 0);
    for (const b of this.bits) {
      b.life -= dt;
      b.x += b.dx * dt;
      b.y += b.dy * dt;
      b.dy += 90 * dt;
      c.save();
      c.translate(b.x, b.y);
      c.globalAlpha = Math.max(0, b.life);
      c.fillStyle = b.color;
      c.strokeStyle = b.color;
      c.beginPath();
      if (["bubble", "ring", "water"].includes(b.kind)) {
        c.arc(0, 0, 3 + 3 * b.life, 0, 7);
        c.stroke();
      } else if (b.kind === "star") {
        for (let i = 0; i < 8; i++) {
          let a = (i * Math.PI) / 4,
            r = i % 2 ? 1.4 : 5;
          c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        c.fill();
      } else {
        c.rotate(b.life * 3);
        c.fillRect(-2, -3, 4, 6);
      }
      c.restore();
    }
  }
}
