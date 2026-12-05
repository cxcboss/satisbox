import { save } from "../services/SaveManager";
import Makeup from "./Lv01MakeupBag";
import Keyboard from "./Lv02KeyboardClean";
import Bento from "./Lv03BentoMaster";
import Potion from "./Lv04PotionShelf";
import Rug from "./Lv05RugRestore";
import Gallery from "./Lv06GalleryBooks";
import Desk from "./Lv07CozyDesk";
import Zen from "./Lv08ZenPlayground";
import type { Level, LevelProps } from "./types";
export const names = [
  "强迫症化妆包",
  "机械键盘",
  "日式便当",
  "彩虹药水架",
  "雨后地毯",
  "山脊画廊",
  "深夜书桌",
  "解压游乐场",
];
export const limits = [120, 180, 150, 180, 240, 180, 150, 0];
export const themes = [
  "makeup",
  "keys",
  "food",
  "potion",
  "rug",
  "gallery",
  "desk",
  "zen",
];
export function createLevel(id: number, options: LevelProps = {}): Level {
  return [
    () => new Makeup(Boolean(save.best[1])),
    () => new Keyboard(),
    () => new Bento(),
    () => new Potion(options.date),
    () => new Rug(),
    () => new Gallery(),
    () => new Desk(),
    () => new Zen(options.toy),
  ][id - 1]();
}
