import { useEffect, useRef } from "react";
import { backdrop, type C } from "../core/art";
import type { Point } from "../core/mathUtils";
export interface CanvasProps {
  title: string;
  theme?: string;
  draw: (c: C, dt: number) => void;
  down?: (p: Point, offset: number) => void;
  move?: (p: Point) => void;
  up?: (p: Point) => void;
  cancel?: () => void;
  paused?: boolean;
  onCanvas?: (canvas: HTMLCanvasElement) => void;
}
export default function CanvasView(props: CanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null),
    current = useRef(props),
    scale = useRef(1),
    origin = useRef({ x: 0, y: 0 }),
    active = useRef(-1);
  current.current = props;
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d")!;
    let frame = 0,
      prev = performance.now();
    const measure = () => {
      const r = canvas.getBoundingClientRect(),
        dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      scale.current = Math.min(r.width / 360, r.height / 620);
      origin.current = {
        x: (r.width - 360 * scale.current) / 2,
        y: (r.height - 620 * scale.current) / 2,
      };
      ctx.setTransform(
        dpr * scale.current,
        0,
        0,
        dpr * scale.current,
        dpr * origin.current.x,
        dpr * origin.current.y,
      );
      backdrop(ctx, current.current.theme || "makeup");
      ctx.save();
      current.current.draw(ctx, 0);
      ctx.restore();
    };
    const ob = new ResizeObserver(measure);
    ob.observe(canvas);
    measure();
    const render = (time: number) => {
      const p = current.current,
        dt =
          p.paused || document.hidden ? 0 : Math.max(0, (time - prev) / 1000);
      prev = time;
      const d = window.devicePixelRatio || 1;
      ctx.setTransform(
        d * scale.current,
        0,
        0,
        d * scale.current,
        d * origin.current.x,
        d * origin.current.y,
      );
      ctx.save();
      p.draw(ctx, dt);
      ctx.restore();
      frame = requestAnimationFrame(render);
    };
    const resetClock = () => {
      prev = performance.now();
    };
    document.addEventListener("visibilitychange", resetClock);
    render(prev);
    current.current.onCanvas?.(canvas);
    return () => {
      cancelAnimationFrame(frame);
      ob.disconnect();
      document.removeEventListener("visibilitychange", resetClock);
    };
  }, []);
  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: (e.clientX - r.left - origin.current.x) / scale.current,
      y: (e.clientY - r.top - origin.current.y) / scale.current,
    };
  }
  return (
    <canvas
      ref={ref}
      aria-label={props.title}
      className="scene"
      onPointerDown={(e) => {
        if (props.paused || active.current !== -1) return;
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        props.down?.(
          point(e),
          e.pointerType === "touch" ? 42 / scale.current : 0,
        );
      }}
      onPointerMove={(e) => {
        if (active.current === e.pointerId && !props.paused)
          props.move?.(point(e));
      }}
      onPointerUp={(e) => {
        if (active.current !== e.pointerId) return;
        active.current = -1;
        if (!props.paused) props.up?.(point(e));
      }}
      onLostPointerCapture={() => {
        if (active.current >= 0) {
          active.current = -1;
          props.cancel?.();
        }
      }}
      onPointerCancel={() => {
        active.current = -1;
        props.cancel?.();
      }}
    />
  );
}
