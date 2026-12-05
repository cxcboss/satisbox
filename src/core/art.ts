import { seeded } from "./mathUtils";
export type C = CanvasRenderingContext2D;
export const ink = "#59483e",
  gold = "#dcad68";
export function grad(
  c: C,
  x: number,
  y: number,
  a: string,
  b: string,
  w = 40,
  h = 60,
) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, a);
  g.addColorStop(1, b);
  return g;
}
export function box(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke = ink,
  lw = 1.5,
) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.lineWidth = lw;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
export function path(c: C, d: string, fill = "", stroke = ink, lw = 1.8) {
  const p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.lineWidth = lw;
    c.strokeStyle = stroke;
    c.stroke(p);
  }
}
export function ellipse(
  c: C,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient,
  edge = "",
  lw = 1.5,
) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, 7);
  c.fillStyle = fill;
  c.fill();
  if (edge) {
    c.lineWidth = lw;
    c.strokeStyle = edge;
    c.stroke();
  }
}
export function line(
  c: C,
  x: number,
  y: number,
  X: number,
  Y: number,
  color: string,
  w = 1.5,
) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = color;
  c.lineWidth = w;
  c.stroke();
}
export function label(
  c: C,
  s: string,
  x: number,
  y: number,
  size = 10,
  color = ink,
  style = "bold",
  font = "Georgia,serif",
) {
  c.fillStyle = color;
  c.font = style + " " + size + "px " + font;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(s, x, y);
}
export function at(
  c: C,
  x: number,
  y: number,
  draw: () => void,
  angle = 0,
  sx = 1,
  sy = sx,
) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(sx, sy);
  draw();
  c.restore();
}
export function sprig(
  c: C,
  x: number,
  y: number,
  angle: number,
  size: number,
  color = "#688773",
) {
  at(
    c,
    x,
    y,
    () => {
      path(c, "M0 0 Q4 -25 0 -64", "", color, 1.8);
      for (let i = 0; i < 5; i++) {
        const y = -8 - i * 10;
        for (const dir of [-1, 1])
          at(
            c,
            1,
            y,
            () => {
              path(c, "M0 0 Q-2 -9 12 -14 Q13 -3 0 0", color, "");
              line(c, 0, 0, 9, -10, "#e2d5ad", 0.55);
            },
            0,
            dir,
            1,
          );
      }
    },
    angle,
    size,
  );
}
export function flower(c: C, x: number, y: number, s: number, col = "#e6ad99") {
  at(
    c,
    x,
    y,
    () => {
      for (let i = 0; i < 6; i++)
        at(
          c,
          0,
          0,
          () => ellipse(c, 0, -5, 3.7, 6, col, "#a97662", 0.65),
          (i * Math.PI) / 3,
        );
      ellipse(c, 0, 0, 3.3, 3.3, "#c99848");
    },
    0,
    s,
  );
}
export function stitch(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  col = "#f1c9aa",
) {
  c.save();
  c.setLineDash([3, 3]);
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.strokeStyle = col;
  c.lineWidth = 1;
  c.stroke();
  c.restore();
}
export function wood(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  dark = false,
) {
  box(
    c,
    x,
    y,
    w,
    h,
    8,
    grad(
      c,
      x,
      y,
      dark ? "#87644e" : "#d6a776",
      dark ? "#594539" : "#ac7958",
      w * 0.2,
      h,
    ),
    "#7d5d49",
    1,
  );
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 8);
  c.clip();
  const r = seeded("grain");
  for (let i = 0; i < h / 2; i++) {
    const yy = y + r() * h,
      xx = x - 30 + r() * w;
    c.beginPath();
    c.moveTo(xx, yy);
    c.bezierCurveTo(xx + 25, yy - 3, xx + 63, yy + 4, xx + 140 * r(), yy + 1);
    c.strokeStyle = i % 2 ? "#f5d4a33c" : "#5c3e352c";
    c.lineWidth = 0.6 + r() * 0.7;
    c.stroke();
  }
  c.restore();
}
export function fabric(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  box(c, x, y, w, h, 8, color, "");
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 8);
  c.clip();
  for (let i = -h; i < w + h; i += 8) {
    line(c, x + i, y, x + i + h, y + h, "#fff0dc24", 1);
    line(c, x + i, y + h, x + i + h, y, "#72554613", 1);
  }
  c.restore();
}
export function backdrop(c: C, theme: string) {
  const colors: Record<string, string[]> = {
    makeup: ["#eee1c4", "#d6b796"],
    keys: ["#e5e7d6", "#abbdad"],
    food: ["#ead6b2", "#c8aa81"],
    potion: ["#d5d6c4", "#a7b1a0"],
    rug: ["#dfcbbb", "#b89986"],
    gallery: ["#ece2c9", "#c9b59d"],
    desk: ["#857a72", "#514c51"],
    zen: ["#d3ddca", "#acb9a9"],
  };
  const [a, b] = colors[theme] || colors.makeup;
  c.fillStyle = grad(c, 0, 0, a, b, 280, 600);
  c.fillRect(-800, -620, 1960, 1860);
  const rng = seeded(theme);
  for (let row = 0; row < 13; row++) {
    const yy = row * 57 - 12;
    c.beginPath();
    c.moveTo(-4, yy);
    c.bezierCurveTo(100, yy + 4, 274, yy - 5, 364, yy + 1);
    c.strokeStyle = theme === "desk" ? "#d8ba9216" : "#9e805d1c";
    c.lineWidth = 0.9;
    c.stroke();
    for (let q = 0; q < 4; q++) {
      const x = rng() * 340,
        y = yy + 8 + rng() * 40;
      c.beginPath();
      c.moveTo(x - 55, y);
      c.bezierCurveTo(x - 18, y + 2, x + 13, y - 6, x + 43, y);
      c.strokeStyle = "#a689661a";
      c.lineWidth = 0.65;
      c.stroke();
    }
  }
  for (let i = 0; i < 1100; i++) {
    const x = rng() * 360,
      y = rng() * 620;
    c.fillStyle = i % 2 ? "#fff6db45" : "#745d481c";
    c.fillRect(x, y, rng() * 2 + 0.4, 0.7);
  }
  // A folded checked tea cloth is tucked under the work surface.
  at(
    c,
    -45,
    470,
    () => {
      fabric(c, 0, 0, 255, 430, "#a2b7a2");
      for (let i = 0; i < 255; i += 19) {
        line(c, i, 0, i, 430, "#e2e1c37a", 7);
        line(c, 0, i, 255, i, "#e2e1c37a", 7);
      }
      stitch(c, 4, 4, 247, 227, 5);
    },
    0.2,
  );
  sprig(c, 368, 13, -2.6, 1.5, "#697c68");
  sprig(c, 371, 33, -2.14, 1.2, "#899a80");
  sprig(c, -6, 566, 0.54, 1.5, "#7d8e74");
  flower(c, 26, 537, 0.88);
  flower(c, 9, 556, 0.68, "#f0d8a1");
  at(
    c,
    324,
    594,
    () => {
      line(c, -41, -8, 42, 1, "#8f6551", 6);
      line(c, -40, -10, 43, -1, "#db9c75", 4);
    },
    -0.24,
  );
}
export function landscape(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  id = 0,
) {
  c.save();
  box(
    c,
    x,
    y,
    w,
    h,
    3,
    ["#ebd2b2", "#cbd8c6", "#e6bdab", "#c4d4d9"][id % 4],
    "",
  );
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  at(c, x, y, () => {
    ellipse(
      c,
      w * 0.73,
      h * 0.24,
      Math.min(w, h) * 0.12,
      Math.min(w, h) * 0.12,
      "#edb472",
    );
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(-1, h);
      for (let i = -1; i <= w + 2; i += 2) {
        let yy =
          h *
          (0.42 +
            j * 0.17 +
            0.12 * Math.sin((i / w) * 5 + id + j) +
            0.05 * Math.cos((i / w) * 11 + j));
        c.lineTo(i, yy);
      }
      c.lineTo(w + 2, h);
      c.closePath();
      c.fillStyle = ["#a1b49f", "#798f83", "#526e68"][j];
      c.fill();
    }
    sprig(c, w * 0.14, h * 0.96, -0.17, h / 160, "#3f6259");
    at(c, w * 0.57, h * 0.59, () => {
      const s = Math.min(w / 72, h / 48);
      c.scale(s, s);
      if (id % 4 === 1) {
        path(
          c,
          "M-12 4 Q-5 -4 1 -3 Q6 -2 5 -9 Q4 -14 9 -15 L14 -14 L9 -12 Q8 -10 10 -5 Q10 1 4 4 Q-2 9 -12 4Z",
          "#e7ddbd",
          "#8d9985",
          0.8,
        );
        line(c, 1, 5, -1, 13, "#7a6b56", 0.8);
        line(c, 4, 5, 7, 11, "#7a6b56", 0.8);
      } else if (id % 4 === 2) {
        for (let i = 0; i < 5; i++) {
          line(c, 0, 12, -11 + i * 5, -8 - (i % 2) * 4, "#5e8067", 1);
          flower(
            c,
            -11 + i * 5,
            -8 - (i % 2) * 4,
            0.32,
            i % 2 ? "#e5c996" : "#dea796",
          );
        }
        path(
          c,
          "M-3 2 L3 2 Q2 6 5 8 Q8 14 4 17 L-4 17 Q-8 13 -5 9 Q-2 6 -3 2Z",
          "#d3a27b",
          "#806f53",
          0.8,
        );
      } else if (id % 4 === 3) {
        path(c, "M-9 7 L12 7 L7 11 L-5 11Z", "#8a6c56", "");
        path(c, "M0 -9 L0 5 L-8 5Z", "#e7d6ae", "");
        path(c, "M2 -6 L9 5 L2 5Z", "#c58b76", "");
      } else {
        for (let i = 0; i < 3; i++)
          path(
            c,
            "M" + (-18 + i * 9) + " -10 q3 -2 5 1 q2 -3 5 -3",
            "",
            "#626f63",
            0.8,
          );
      }
    });
  });
  c.restore();
}
export function key(c: C, k: string, color: string, dirty = false) {
  box(c, -21, -17, 42, 35, 6, "#837668");
  box(c, -20, -19, 39, 30, 5, grad(c, -18, -16, color, "#dec5ab"), ink);
  line(c, -15, -15, 10, -15, "#fff2d6", 1.5);
  label(c, k, -1, -3, 12);
  if (dirty)
    for (let i = 0; i < 9; i++)
      ellipse(
        c,
        Math.sin(i * 4) * 15,
        Math.cos(i * 5) * 11,
        1.7 + (i % 3),
        1.4,
        "#7769539c",
      );
}
export const palettes = ["#d68d81", "#88a99c", "#9a9cb6", "#cba46e"];
export function bottle(c: C, id: number) {
  const h = 35 + (id % 4) * 11,
    col = palettes[Math.floor(id / 4) % 4];
  at(c, 0, 20, () => {
    box(c, -6, -h - 8, 12, 12, 2, "#ab8058");
    for (let i = -4; i < 6; i += 3)
      line(c, i, -h - 6, i + 1, -h - 2, "#d9ad79", 0.8);
    const d =
      "M-8 " +
      (-h + 1) +
      " L-8 " +
      (-h + 9) +
      " Q-18 " +
      (-h + 13) +
      " -18 " +
      (-h + 20) +
      " L-18 -2 Q-18 4 -12 4 L12 4 Q18 4 18 -2 L18 " +
      (-h + 20) +
      " Q18 " +
      (-h + 13) +
      " 8 " +
      (-h + 9) +
      " L8 " +
      (-h + 1) +
      "Z";
    path(c, d, "#f8efd8c9", "#726d60", 2);
    c.save();
    c.clip(new Path2D(d));
    c.fillStyle = grad(c, -15, -h * 0.4, col, "#706456", 32, h * 0.7);
    c.beginPath();
    c.moveTo(-23, -h * 0.6);
    c.bezierCurveTo(-8, -h * 0.47, 5, -h * 0.67, 22, -h * 0.55);
    c.lineTo(22, 5);
    c.lineTo(-23, 5);
    c.fill();
    c.restore();
    box(c, -8, -h - 1, 16, 4, 2, "#e6d5b6", "#857a66", 1);
    line(c, -13, -h + 21, -13, -5, "#fffae6c0", 2.3);
    box(c, -10, -h * 0.4, 20, 13, 3, "#f3dfb8", "#ae916c", 0.8);
    label(c, ["✿", "❧", "✦"][Math.floor(id / 4) % 3], 0, -h * 0.4 + 7, 10);
  });
}
export function cosmetic(c: C, id: number, capped = true) {
  switch (id) {
    case 0:
      box(c, -10, -5, 20, 27, 4, grad(c, -10, 0, "#e0ac91", "#a45c61"));
      box(c, -10, -8, 20, 7, 1, "#daa85e");
      if (capped) {
        box(c, -11, -27, 22, 23, 4, grad(c, -12, -25, "#ecb7a4", "#b56e75"));
        line(c, -7, -23, -7, -10, "#f7d9c0", 1.5);
      } else path(c, "M-7 -8 L-7 -23 Q0 -35 7 -25 L7 -8Z", "#bc6065");
      break;
    case 10:
      box(c, -11, -13, 22, 27, 4, grad(c, -12, -20, "#edb6a7", "#b46c74"));
      box(c, -10, 10, 20, 3, 1, "#d9aa70");
      break;
    case 1:
      ellipse(c, 0, 0, 24, 22, grad(c, -20, -20, "#d6a770", "#9e705a"), ink);
      ellipse(c, 0, -2, 21, 18, "#ead0af", "#8e6d51");
      ellipse(c, 0, -2, 17, 14, "#dea49c", "#c68d7e");
      flower(c, 0, -2, 0.75, "#ecc3ac");
      break;
    case 2:
      box(c, -29, -18, 58, 38, 7, "#b17e66");
      box(c, -28, -20, 56, 36, 6, "#e2b5a1");
      for (let i = 0; i < 6; i++) {
        let x = -16 + (i % 3) * 16,
          y = -10 + Math.floor(i / 3) * 15;
        ellipse(
          c,
          x,
          y,
          6,
          5.5,
          ["#bb8176", "#ca9c7b", "#927671", "#cfaaa0", "#bea487", "#a5a18c"][i],
          "#a77d67",
          0.9,
        );
      }
      break;
    case 3:
      path(c, "M-5 2 L-3 29 Q0 33 3 29 L5 1Z", "#bb866c");
      box(c, -6, -8, 12, 15, 2, "#d8b37c");
      path(c, "M-6 -8 Q-18 -28 -4 -32 Q11 -38 13 -25 Q13 -17 6 -8Z", "#9e7d66");
      for (let i = -6; i < 9; i += 3)
        line(c, i, -25, i * 0.65, -10, "#c9a78a", 0.9);
      break;
    case 4:
      box(c, -15, -12, 30, 32, 7, "#adc5b0");
      box(c, -8, -24, 16, 13, 3, "#c99b68");
      box(c, -11, -4, 22, 15, 2, "#f0ddbb");
      sprig(c, 0, 8, 0.3, 0.19);
      break;
    case 5:
      box(c, -16, -12, 32, 30, 7, "#d6a29a");
      box(c, -11, -24, 22, 14, 4, "#ad8668");
      line(c, -10, -7, -10, 8, "#fbe0cd", 2);
      flower(c, 2, 2, 0.5);
      break;
    case 6:
      path(c, "M-14 -24 L14 -24 L10 17 Q0 23 -10 17Z", "#e8ccab");
      box(c, -10, 16, 20, 9, 2, "#9bb5a1");
      line(c, -11, -21, 11, -21, "#bc9a7c", 2);
      sprig(c, -1, 9, 0.2, 0.27);
      break;
    case 7:
      box(c, -7, -29, 14, 60, 5, "#9b9d9e");
      box(c, -7, -29, 14, 22, 4, "#dbb486");
      for (let i = -4; i <= 4; i += 3) line(c, i, -26, i, -12, "#ad8b69", 1);
      break;
    case 8:
      ellipse(c, 0, -5, 19, 19, "#c99b76", ink);
      ellipse(
        c,
        0,
        -5,
        15,
        15,
        grad(c, -15, -20, "#ecede2", "#a7bbb7"),
        "#a68f70",
      );
      box(c, -4, 14, 8, 17, 3, "#cda17f");
      line(c, -9, -6, 2, -16, "#fff4df", 2);
      break;
    case 9:
      box(c, -22, -9, 44, 18, 6, "#bb8d75");
      for (let i = -17; i < 20; i += 5) line(c, i, 3, i, 15, "#7e6754", 2.8);
      flower(c, -7, -2, 0.45);
      break;
  }
}
export function ingredient(c: C, id: number) {
  if (id < 2) {
    box(
      c,
      -22,
      -14,
      44,
      28,
      7,
      grad(c, -22, -12, "#f9d680", "#dca44d"),
      "#986f43",
    );
    for (let j = 0; j < 13; j++) {
      const x = Math.sin(j * 7) * 17,
        y = Math.cos(j * 3) * 9;
      ellipse(c, x, y, 1.4, 0.7, "#c58b465e");
    }
    path(
      c,
      "M-15 7 Q-24 -7 -10 -8 Q2 -12 12 -1 Q16 7 7 8 Q-5 7 -8 0 Q-8 -4 -2 -2",
      "",
      "#c98845",
      2,
    );
  } else if (id < 4) {
    path(
      c,
      "M-13 2 Q-16 -24 0 -23 Q15 -22 13 1 L17 14 Q15 21 10 16 L5 8 L4 17 Q1 23 -3 17 L-7 8 L-12 17 Q-20 21 -17 13Z",
      "#c77e66",
      "#885c4c",
    );
    path(c, "M-9 -13 Q-5 -19 0 -19 M5 -17 L9 -14", "", "#dfaa89", 1.8);
    ellipse(c, -4, -4, 1.4, 1.8, ink);
    ellipse(c, 4, -4, 1.4, 1.8, ink);
  } else {
    ellipse(c, 0, 0, 15, 15, "#bd7264", ink);
    for (let i = 0; i < 5; i++)
      at(
        c,
        0,
        -11,
        () => path(c, "M0 0 L0 -8 L3 -1Z", "#708a64", ""),
        i * 1.26,
      );
  }
}
