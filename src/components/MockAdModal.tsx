import { useEffect, useRef, useState } from "react";
export default function MockAdModal({ end }: { end: (ok: boolean) => void }) {
  const [sec, set] = useState(3),
    cb = useRef(end);
  cb.current = end;
  useEffect(() => {
    let elapsed = 0,
      last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      if (!document.hidden) elapsed += Math.min(now - last, 150);
      last = now;
      set(Math.max(0, Math.ceil((3000 - elapsed) / 1000)));
      if (elapsed >= 3000) {
        clearInterval(id);
        cb.current(true);
      }
    }, 80);
    return () => clearInterval(id);
  }, []);
  return (
    <section className="veil ad" role="dialog" aria-label="模拟广告">
      <div className="paper">
        <small>MOCK AD</small>
        <h2>休息片刻</h2>
        <strong>{sec}</strong>
        <button onClick={() => end(false)}>提前关闭</button>
      </div>
    </section>
  );
}
