import CanvasView from "./SceneStill";
import { at, backdrop, box, flower, label, line, stitch } from "../core/art";
import { dateKey, streak } from "../core/mathUtils";
import { save } from "../services/SaveManager";
export default function DailyChallengeView({
  day,
  play,
}: {
  day: string;
  play: () => void;
}) {
  const d = new Date(day + "T12:00:00"),
    month = d.getMonth(),
    year = d.getFullYear(),
    first = new Date(year, month, 1).getDay();
  return (
    <>
      <CanvasView
        title="每日挑战印章日历"
        revision={day + save.days.length}
        draw={(c) => {
          backdrop(c, "makeup");
          box(c, 37, 151, 286, 271, 9, "#f1dfbd", "#a78c6c");
          stitch(c, 43, 157, 274, 259, 6, "#c0a580");
          label(
            c,
            year + "　/　" + String(month + 1).padStart(2, "0"),
            180,
            185,
            23,
            "#856a50",
            "italic",
          );
          for (let i = 0; i < 7; i++)
            label(c, "日一二三四五六"[i], 69 + i * 37, 221, 11);
          line(c, 55, 236, 305, 236, "#c5aa82");
          for (let n = 1; n <= new Date(year, month + 1, 0).getDate(); n++) {
            const k = first + n - 1,
              x = 69 + (k % 7) * 37,
              y = 255 + Math.floor(k / 7) * 28,
              stamp = dateKey(new Date(year, month, n));
            if (save.days.includes(stamp)) flower(c, x, y, 0.93, "#cfaa8e");
            if (stamp === day)
              line(c, x - 8, y + 9, x + 8, y + 9, "#af6b5c", 2);
            label(c, String(n), x, y, 12);
          }
          at(c, 288, 163, () => flower(c, 0, 0, 1.3));
        }}
      />
      <header className="page-title">
        <h1>今日强迫症</h1>
        <span>✦ ×2</span>
      </header>
      <div className="room-buy">
        <small>连续 {streak(save.days, day)} 天</small>
        <button className="primary" onClick={play}>
          {save.days.includes(day) ? "再玩一次" : "打开今日挑战"} ›
        </button>
      </div>
    </>
  );
}
