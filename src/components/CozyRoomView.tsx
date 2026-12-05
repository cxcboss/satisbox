import { useRef, useState } from "react";
import {
  at,
  backdrop,
  box,
  ellipse,
  grad,
  landscape,
  label,
  line,
  path,
  sprig,
  wood,
  type C,
} from "../core/art";
import { woven } from "../levels/Lv05RugRestore";
import CanvasView from "./SceneStill";
import {
  decoration,
  furniture,
  persist,
  prices,
  save,
} from "../services/SaveManager";
import { track } from "../services/AnalyticsService";
import { audio } from "../core/AudioEngine";
const anchors = [
  [110, 220],
  [170, 394],
  [94, 341],
  [261, 255],
  [224, 339],
  [287, 328],
  [113, 380],
  [186, 388],
];
function prop(c: C, i: number) {
  switch (i) {
    case 0:
      box(c, -51, -52, 102, 101, 3, "#cba77e");
      landscape(c, -45, -46, 90, 89, 1);
      line(c, 0, -46, 0, 43, "#e4d0a7", 5);
      line(c, -45, 0, 45, 0, "#e4d0a7", 4);
      break;
    case 1:
      woven(c, -90, -20, 180, 46);
      break;
    case 2:
      path(
        c,
        "M-46 7 Q-49 -6 -33 -17 Q-27 -39 -2 -35 Q19 -40 33 -18 Q52 -10 48 10 Q46 27 25 27 L-27 25 Q-46 23 -46 7Z",
        "#b78678",
      );
      path(c, "M-33 -14 Q-27 15 1 13 Q21 11 33 -12", "", "#946c63", 2);
      break;
    case 3:
      wood(c, -34, -61, 68, 115);
      box(c, -29, -54, 58, 99, 2, "#846c56");
      for (let j = 0; j < 2; j++) {
        for (let k = 0; k < 6; k++)
          box(
            c,
            -26 + k * 8,
            -46 + j * 44 + (k % 3) * 3,
            7,
            31 - (k % 3) * 3,
            1,
            ["#b39a78", "#919e89", "#bc8b7d"][k % 3],
          );
        line(c, -29, -12 + j * 44, 29, -12 + j * 44, "#d0a278", 4);
      }
      break;
    case 4:
      path(c, "M-15 -6 L15 -6 L11 18 L-10 18Z", "#c18d6e");
      for (let j = 0; j < 5; j++)
        sprig(c, 0, -4, -0.83 + j * 0.4, 0.38 + (j % 2) * 0.17);
      break;
    case 5:
      line(c, 0, -58, 0, 31, "#967d62", 4);
      ellipse(c, 0, 33, 17, 4, "#97775a");
      path(c, "M-15 -73 L14 -73 L23 -46 L-23 -46Z", "#ecd098");
      break;
    case 6:
      wood(c, -26, -12, 52, 24);
      ellipse(c, -5, -11, 15, 5, "#595951");
      ellipse(c, -5, -11, 4, 1.8, "#c3a583");
      line(c, 16, -16, 7, -9, "#c7baa1", 2);
      break;
    case 7:
      ellipse(c, 0, 3, 20, 12, "#ce9760", "#996c49");
      path(
        c,
        "M-18 0 L-20 -10 L-13 -6 Q-8 -9 -4 -6 L0 -11 L0 0 Q-1 9 -11 9 Q-20 8 -18 0Z",
        "#d6a26d",
      );
      path(
        c,
        "M-15 0 Q-13 2 -11 0 M-8 0 Q-6 2 -4 0 M18 3 Q24 13 4 12",
        "",
        "#936542",
        1.4,
      );
      break;
  }
}
export default function CozyRoomView() {
  const [, refresh] = useState(0),
    anim = useRef({ id: -1, time: 0 }),
    stamps = decoration(),
    available = furniture.findIndex((_, i) => !save.owned.includes(i));
  function buy() {
    if (available < 0 || save.stars < prices[available]) return;
    save.stars -= prices[available];
    save.owned.push(available);
    persist();
    anim.current = { id: available, time: performance.now() };
    audio.playSnap(available);
    track("room_item_unlocked", { item: furniture[available] });
    refresh((v) => v + 1);
  }
  return (
    <>
      <CanvasView
        revision={save.owned.join(",") + "-" + stamps}
        animateUntil={anim.current.time + 750}
        title="治愈小屋家具"
        draw={(c) => {
          backdrop(c, "makeup");
          box(c, 26, 136, 308, 284, 3, "#e6cfad", "#a78c6c");
          for (let k = 34; k < 333; k += 15)
            line(c, k, 138, k, 321, "#d3b996", 1);
          wood(c, 27, 320, 306, 103);
          for (let k = 0; k < 5; k++)
            line(c, 30, 324 + k * 21, 331, 324 + k * 21, "#a17e5e", 1);
          if (!save.owned.includes(0)) {
            box(c, 58, 168, 103, 102, 3, "#ad9d83");
            box(c, 65, 175, 89, 88, 2, "#b4b2a0");
            line(c, 110, 175, 110, 263, "#baa78c", 4);
          }
          for (const id of [0, 1, 3, 5, 2, 4, 6, 7])
            if (save.owned.includes(id)) {
              const [x, y] = anchors[id],
                t = (performance.now() - anim.current.time) / 1000,
                s =
                  id === anim.current.id && t < 0.75
                    ? 1 + Math.sin(t * 18) * 0.2 * Math.exp(-t * 4)
                    : 1;
              at(c, x, y, () => prop(c, id), 0, s);
            }
          if (stamps >= 3) sprig(c, 177, 199, -0.2, 0.5);
          if (stamps >= 7) label(c, "✦ ✧ ✦", 206, 167, 18, "#ca9f54");
        }}
      />
      <header className="page-title">
        <h1>治愈小屋</h1>
        <span>✦ {save.stars}</span>
      </header>
      <div className="room-buy">
        <small>{save.owned.length} / 8</small>
        {available >= 0 ? (
          <button disabled={save.stars < prices[available]} onClick={buy}>
            {furniture[available]}　✦ {prices[available]}
          </button>
        ) : (
          <strong>小屋已布置好</strong>
        )}
      </div>
    </>
  );
}
