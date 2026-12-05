import { dist, type Point } from "../core/mathUtils";
export type Piece = Point & {
  kind: string;
  id: number;
  w: number;
  h: number;
  target: Point;
  angle: number;
  placed: boolean;
  home: Point;
  goalAngle?: number;
  returning?: boolean;
};
export const piece = (
  kind: string,
  id: number,
  x: number,
  y: number,
  w: number,
  h: number,
  tx: number,
  ty: number,
  placed = false,
): Piece => ({
  kind,
  id,
  x,
  y,
  w,
  h,
  target: { x: tx, y: ty },
  home: { x, y },
  placed,
  angle: 0,
});
export class GridSnapEngine {
  hit(items: Piece[], p: Point) {
    return [...items]
      .reverse()
      .find(
        (o) =>
          !o.placed &&
          Math.abs(p.x - o.x) < o.w / 2 + 5 &&
          Math.abs(p.y - o.y) < o.h / 2 + 5,
      );
  }
  polygon(p: Point, verts: Point[]) {
    let inside = false;
    for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
      const a = verts[i],
        b = verts[j];
      if (
        a.y > p.y !== b.y > p.y &&
        p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x
      )
        inside = !inside;
    }
    return inside;
  }
  merge(o: Piece, parent: Piece, p: Point) {
    if (dist(p, parent) > 28) return false;
    o.placed = true;
    return true;
  }
  drop(o: Piece, p: Point, allowed = true, poly?: Point[]) {
    if (
      allowed &&
      (poly
        ? this.polygon(p, poly)
        : dist(o.target, p) < Math.max(17, Math.min(30, o.w * 0.62))) &&
      (o.angle - (o.goalAngle ?? 0)) % 360 === 0
    ) {
      Object.assign(o, o.target, { placed: true, returning: false });
      return true;
    }
    o.returning = true;
    return false;
  }
  rotate(o: Piece) {
    o.angle = (o.angle + 90) % 360;
  }
  tick(items: Piece[], dt: number) {
    for (const o of items)
      if (o.returning) {
        const f = 1 - Math.exp(-dt * 17);
        o.x += (o.home.x - o.x) * f;
        o.y += (o.home.y - o.y) * f;
        if (dist(o, o.home) < 0.3)
          Object.assign(o, o.home, { returning: false });
      }
  }
}
