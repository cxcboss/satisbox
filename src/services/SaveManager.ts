import { dateKey, streak } from "../core/mathUtils";
const key = "satisbox.v1";
export const furniture = [
  "擦亮窗户",
  "编织地毯",
  "懒人沙发",
  "胡桃木书架",
  "龟背竹",
  "落地灯",
  "黑胶唱片机",
  "打盹橘猫",
];
export const prices = [1, 2, 2, 3, 3, 4, 4, 5];
const defaults = () => ({
  schemaVersion: 1,
  stars: 0,
  best: {} as Record<number, number>,
  owned: [] as number[],
  days: [] as string[],
  sequence: 0,
  all: false,
  bgm: true,
  sfx: true,
  haptic: true,
  zen: false,
});
function read() {
  try {
    return {
      ...defaults(),
      ...JSON.parse(localStorage.getItem(key) || "{}"),
    } as ReturnType<typeof defaults>;
  } catch {
    return defaults();
  }
}
export const save = read();
export function persist() {
  try {
    localStorage.setItem(key, JSON.stringify(save));
  } catch {}
}
export function unlocked() {
  return save.all
    ? 8
    : Math.min(8, 1 + Math.max(0, ...Object.keys(save.best).map(Number)));
}
window.addEventListener("storage", (event) => {
  if (event.key === key) Object.assign(save, read());
});
export async function dayReward(day: string, stars: number) {
  const claim = () => {
    Object.assign(save, read());
    if (day !== dateKey() || save.days.includes(day)) return 0;
    save.days.push(day);
    save.stars += 2 * stars;
    persist();
    return 2 * stars;
  };
  return navigator.locks
    ? navigator.locks.request("satisbox-daily-star", claim)
    : claim();
}
export function decoration() {
  return Math.max(0, ...save.days.map((d) => streak(save.days, d)));
}
