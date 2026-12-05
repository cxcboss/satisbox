import assert from "node:assert/strict";
import { build } from "esbuild";
const values = new Map();
globalThis.window = { addEventListener() {} };
globalThis.localStorage = {
  getItem: (key) => values.get(key) ?? null,
  setItem: (key, value) => values.set(key, value),
};
const result = await build({
  entryPoints: ["src/services/SaveManager.ts"],
  bundle: true,
  format: "esm",
  write: false,
});
const { save, persist, dayReward, decoration } = await import(
  "data:text/javascript;base64," +
    Buffer.from(result.outputFiles[0].contents).toString("base64")
);
const realDate = Date,
  day = (s) => new realDate(s + "T12:00:00"),
  calendar = [
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
    "2026-12-04",
    "2026-12-05",
    "2026-12-06",
    "2026-12-07",
  ];
let now = day(calendar[0]);
globalThis.Date = class extends realDate {
  constructor(...args) {
    super(...(args.length ? args : [now.getTime()]));
  }
  static now() {
    return now.getTime();
  }
};
try {
  for (const [i, key] of calendar.entries()) {
    now = day(key);
    assert.equal(await dayReward(key, 3), 6);
    assert.equal(await dayReward(key, 3), 0);
    assert.equal(decoration(), i + 1);
  }
  now = day("2026-12-08");
  assert.equal(await dayReward("2026-12-07", 3), 0);
  assert.equal(save.stars, 42);
  save.days.push("2026-12-11");
  persist();
  assert.equal(decoration(), 7);
  console.log(
    "Daily reward, replay, midnight rollover, persistent 3/7-day milestones and a missed-day gap passed.",
  );
} finally {
  globalThis.Date = realDate;
}
