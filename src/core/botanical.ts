import { at, ellipse, path, sprig, type C } from "./art";
// Layered petals follow the spiral of a pressed garden rose.
export function rose(c: C, x: number, y: number, r: number, angle = 0) {
  at(
    c,
    x,
    y,
    () => {
      for (let j = 0; j < 3; j++) {
        const n = 7 - j,
          k = 1 - j * 0.23;
        for (let i = 0; i < n; i++)
          at(
            c,
            0,
            0,
            () => {
              path(
                c,
                "M-7 2 Q-13 -2 -11 -9 Q-10 -14 -5 -14 Q-1 -18 4 -15 Q13 -15 12 -8 Q12 -3 6 1 Q0 5 -7 2Z",
                ["#c98d83", "#dba296", "#edbaaa"][j],
                "#a9796b",
                0.7,
              );
              path(c, "M-9 -9 Q-5 -14 0 -12 Q5 -15 8 -11", "", "#f0c0a9", 0.8);
            },
            (i * 6.283) / n + j * 0.58,
            k,
          );
      }
    },
    angle,
    r / 16,
  );
  at(
    c,
    x,
    y,
    () =>
      path(
        c,
        "M-3 1 Q-5 -3 0 -4 Q5 -4 4 0 Q3 3 0 2 Q-2 0 1 -1",
        "",
        "#a77160",
        1,
      ),
    angle,
    r / 16,
  );
}
export function bouquet(c: C, x: number, y: number, size: number, flip = 1) {
  at(
    c,
    x,
    y,
    () => {
      sprig(c, 0, 2, -0.9, 0.69, "#899a80");
      sprig(c, 3, 3, 0.46, 0.76, "#82957e");
      sprig(c, -7, 2, -1.48, 0.48, "#9aa285");
      sprig(c, 6, 2, 1.25, 0.51, "#8d9f86");
      rose(c, 1, -5, 13, 0.2);
      rose(c, -17, -6, 8, -0.5);
      rose(c, 14, -12, 7, 0.7);
      for (let i = 0; i < 4; i++)
        ellipse(c, 18 + i * 2, -4 - i * 3, 1.5, 1.8, "#e8c697", "#ae9171", 0.4);
    },
    0,
    size * flip,
    size,
  );
}
