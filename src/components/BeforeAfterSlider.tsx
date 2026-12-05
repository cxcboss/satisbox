import { useState } from "react";
export default function BeforeAfterSlider({
  before,
  after,
}: {
  before: string;
  after: string;
}) {
  const [v, set] = useState(50);
  return (
    <div className="compare">
      <img src={after} alt="整理后" />
      <img
        src={before}
        style={{ clipPath: "inset(0 " + (100 - v) + "% 0 0)" }}
        alt="整理前"
      />
      <div className="seam" style={{ left: v + "%" }}>
        <b>‹ ›</b>
      </div>
      <input
        aria-label="整理前后拉帘"
        type="range"
        min="0"
        max="100"
        value={v}
        onChange={(e) => set(+e.target.value)}
      />
    </div>
  );
}
