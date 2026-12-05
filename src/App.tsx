import { useEffect, useRef, useState } from "react";
import { createLevel, limits, names } from "./levels/registry";
import { dateKey } from "./core/mathUtils";
import { audio } from "./core/AudioEngine";
import { save, unlocked, persist, dayReward } from "./services/SaveManager";
import { events, track } from "./services/AnalyticsService";
import { ads, type AdPlacement } from "./services/AdService";
import { type Level } from "./levels/types";
import MobileStageShell from "./components/MobileStageShell";
import CanvasView from "./components/CanvasView";
import LevelHUD from "./components/LevelHUD";
import HomeLobby, { Nav, type Page } from "./components/HomeLobby";
import CozyRoomView from "./components/CozyRoomView";
import DailyChallengeView from "./components/DailyChallengeView";
import VictoryOverlay from "./components/VictoryOverlay";
import MockAdModal from "./components/MockAdModal";
import { ghost } from "./components/GhostHandGuide";
import type Zen from "./levels/Lv08ZenPlayground";
type View = "level" | Page;
type Modal = "" | "settings" | "timeout" | "debug" | "locked";
type Run = {
  g: Level;
  id: number;
  date?: string;
  toy: number;
  before: string;
  elapsed: number;
  left: number;
  hints: number;
  first: boolean;
  finished: boolean;
  key: number;
};
let serial = 0;
function photo(g: Level) {
  const canvas = document.createElement("canvas");
  canvas.width = 540;
  canvas.height = 930;
  const c = canvas.getContext("2d")!;
  c.scale(1.5, 1.5);
  g.draw(c, 0);
  return canvas.toDataURL("image/webp", 0.88);
}
function run(id: number, date?: string, toy = 0): Run {
  const g = createLevel(id, { date, toy });
  return {
    g,
    id,
    date,
    toy,
    before: photo(g),
    elapsed: 0,
    left: limits[id - 1],
    hints: 0,
    first: false,
    finished: false,
    key: ++serial,
  };
}
const cold = Object.keys(save.best).length === 0;
const toolIcons = [
  ["✿"],
  ["⌃", "≋", "▦", "♫"],
  ["╱", "⁙", "▣"],
  ["⇄"],
  ["❧", "◌", "◎", "≋"],
  ["⤾", "⇥", "⇄"],
  ["♧", "✎", "☼"],
  ["◉", "☂", "≋"],
];
export default function App() {
  const [view, setView] = useState<View>(cold ? "level" : "map"),
    [r, setRun] = useState(() => run(1)),
    [modal, setModal] = useState<Modal>(""),
    [date, setDate] = useState(dateKey()),
    [mock, setMock] = useState(false),
    [victory, setVictory] = useState<{
      after: string;
      stars: number;
      amount: number;
      bonus: number;
    } | null>(null),
    [locked, setLocked] = useState(1),
    [, refresh] = useState(0);
  const render = () => refresh((v) => v + 1),
    resolveAd = useRef<((ok: boolean) => void) | null>(null),
    busy = useRef(false),
    visible = useRef(!document.hidden),
    firstFrame = useRef(performance.now()),
    firstRecorded = useRef(false),
    pauseRef = useRef(false);
  const toyCover = useRef<Level | null>(null);
  if (view === "toys" && !toyCover.current) toyCover.current = createLevel(8);
  const paused = !!modal || mock || !!victory;
  pauseRef.current = mock;
  useEffect(() => {
    track("app_cold_start", { directToLv1: cold });
    const update = () => {
      visible.current = !document.hidden;
      audio.pause(document.hidden || pauseRef.current);
      setDate(dateKey());
    };
    document.addEventListener("visibilitychange", update);
    const t = setInterval(() => setDate(dateKey()), 10000);
    ads.mock = () =>
      new Promise((ok) => {
        resolveAd.current = ok;
        pauseRef.current = true;
        audio.pause(true);
        setMock(true);
      });
    return () => {
      document.removeEventListener("visibilitychange", update);
      clearInterval(t);
      ads.mock = undefined;
    };
  }, []);
  useEffect(() => {
    audio.pause(mock || document.hidden);
  }, [mock]);
  useEffect(() => {
    if (paused) r.g.cancel();
  }, [paused, r]);
  useEffect(() => {
    if (view === "level") {
      track("level_start", { levelId: r.id, durationSec: 0, hintsUsed: 0 });
      r.g.onValid = () => {
        if (!firstRecorded.current) {
          firstRecorded.current = true;
          track("first_valid_interaction", {
            levelId: r.id,
            milliseconds: Math.round(performance.now() - firstFrame.current),
          });
        }
        r.first = true;
      };
      r.g.tickCallback = render;
    }
  }, [r, view]);
  function play(id: number, d?: string, toy = 0) {
    audio.wake();
    setVictory(null);
    setModal("");
    setRun(run(id, d, toy));
    setView("level");
  }
  function go(page: Page) {
    audio.wake();
    setModal("");
    setVictory(null);
    setView(page);
  }
  function open(id: number) {
    if (id > unlocked()) {
      setLocked(id);
      setModal("locked");
    } else play(id);
  }
  async function reward(p: AdPlacement, cb: () => void) {
    if (busy.current) return;
    busy.current = true;
    try {
      if ((await ads.play(p)).completed) cb();
    } finally {
      busy.current = false;
    }
  }
  function endMock(ok: boolean) {
    const resolve = resolveAd.current;
    if (!resolve) return;
    resolveAd.current = null;
    setMock(false);
    resolve(ok);
  }
  async function win() {
    if (r.finished) return;
    r.finished = true;
    const stars =
      1 +
      Number(r.hints === 0) +
      Number(r.elapsed < limits[r.id - 1] * 0.65 || save.sequence >= 2);
    let amount = 0;
    if (r.date) {
      if (dateKey() === r.date) amount = await dayReward(r.date, stars);
      track("daily_challenge_complete", { date: r.date, stars: amount });
    } else {
      save.sequence++;
      save.best[r.id] = Math.max(save.best[r.id] || 0, stars);
      amount = stars;
      save.stars += amount;
      persist();
    }
    audio.playVictory();
    track("level_complete", {
      levelId: r.id,
      durationSec: Math.round(r.elapsed),
      hintsUsed: r.hints,
    });
    setVictory({
      after: photo(r.g),
      stars,
      amount,
      bonus: r.date ? (r.date === dateKey() ? -1 : -2) : 0,
    });
  }
  function frame(c: CanvasRenderingContext2D, dt: number) {
    r.g.draw(c, dt);
    if (!paused && visible.current && dt > 0) {
      if (!r.g.done) {
        r.elapsed += dt;
        if (!save.zen && r.id !== 8) {
          const prev = Math.ceil(r.left);
          r.left = Math.max(0, r.left - dt);
          if (prev !== Math.ceil(r.left)) render();
          if (r.left <= 0) {
            save.sequence = 0;
            persist();
            setModal("timeout");
            track("level_fail", {
              levelId: r.id,
              durationSec: Math.round(r.elapsed),
              hintsUsed: r.hints,
            });
          }
        }
      } else if (r.g.time - r.g.celebration > 0.62) win();
    }
    ghost(c, r.g, r.id);
  }
  async function next() {
    if (busy.current) return;
    busy.current = true;
    try {
      await ads.interstitial(r.id);
      if (r.id === 1 || r.date || r.id === 8) go(r.date ? "daily" : "map");
      else play(r.id + 1);
    } finally {
      busy.current = false;
    }
  }
  const hint = () => {
    const give = () => {
      r.hints++;
      r.g.hintNow();
      render();
    };
    if (!r.hints) give();
    else void reward("hint_reward", give);
  };
  const toggle = (k: "bgm" | "sfx" | "haptic" | "zen") => {
    save[k] = !save[k];
    persist();
    render();
  };
  const toys = ["气泡膜", "雨夜玻璃", "枯山水"],
    toyMax = unlocked() >= 7 ? 2 : unlocked() >= 4 ? 1 : 0;
  return (
    <MobileStageShell>
      <div className={view === "level" && r.id === 7 ? "dark-desk" : ""}>
        {view === "level" ? (
          <>
            <CanvasView
              key={r.key}
              theme={r.g.theme}
              title={r.g.name}
              draw={frame}
              down={(p, o) => {
                audio.wake();
                r.g.begin(p, o);
              }}
              move={(p) => r.g.move(p)}
              up={(p) => r.g.end(p)}
              cancel={() => r.g.cancel()}
              paused={paused || r.finished}
            />
            <LevelHUD
              id={r.id}
              name={r.g.name}
              progress={r.g.progress}
              seconds={save.zen || r.id === 8 ? null : Math.ceil(r.left)}
              exit={() => go("map")}
              replay={() => play(r.id, r.date, r.toy)}
              hint={hint}
              settings={() => setModal("settings")}
              showAdBadge={ads.mode !== "FREE_PASS"}
              freeRemaining={r.hints ? 0 : 1}
            />
            {r.id === 8 ? (
              <div className="toolbelt toys">
                {toys.map((t, i) => (
                  <button
                    key={t}
                    disabled={i > toyMax}
                    aria-pressed={i === r.toy}
                    onClick={() => play(8, undefined, i)}
                  >
                    {t}
                  </button>
                ))}
                <button
                  aria-label="换新或抚平"
                  onClick={() => (r.g as Zen).reset()}
                >
                  ↺
                </button>
              </div>
            ) : (
              <div className="toolbelt" aria-label="当前步骤">
                {r.g.steps.steps.map((s, i) => (
                  <span
                    key={s}
                    aria-current={r.g.steps.index === i ? "step" : undefined}
                  >
                    <b>{toolIcons[r.id - 1][i]}</b>
                    {r.g.steps.index === i ? s : ""}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            {view === "map" ? (
              <HomeLobby open={open} debug={() => setModal("debug")} />
            ) : view === "room" ? (
              <CozyRoomView />
            ) : view === "daily" ? (
              <DailyChallengeView day={date} play={() => play(4, dateKey())} />
            ) : (
              <>
                <CanvasView
                  title="解压玩具图鉴"
                  draw={(c) => {
                    toyCover.current?.draw(c, 0);
                  }}
                />
                <header className="page-title">
                  <h1>玩具图鉴</h1>
                </header>
                <div className="toy-list">
                  {toys.map((t, i) => (
                    <button
                      key={t}
                      disabled={i > toyMax}
                      onClick={() => play(8, undefined, i)}
                    >
                      {t}
                      {i > toyMax ? " · 待解锁" : " ›"}
                    </button>
                  ))}
                </div>
              </>
            )}
            <Nav page={view} go={go} />
          </>
        )}
        {modal && (
          <section className="veil" role="dialog">
            <article className="paper">
              <button
                className="close"
                aria-label="关闭"
                onClick={() => {
                  if (modal === "timeout") return;
                  setModal("");
                }}
              >
                ×
              </button>
              {modal === "settings" ? (
                <>
                  <h2>随身工具</h2>
                  {(
                    [
                      ["bgm", "八音盒"],
                      ["sfx", "触感音效"],
                      ["haptic", "轻震动"],
                      ["zen", "禅意不限时"],
                    ] as const
                  ).map(([k, s]) => (
                    <button
                      className="setting"
                      key={k}
                      aria-pressed={save[k]}
                      onClick={() => toggle(k)}
                    >
                      {s}
                      <b>{save[k] ? "开" : "关"}</b>
                    </button>
                  ))}
                  {r.id < 8 && !r.date && (
                    <button
                      className="text-btn"
                      onClick={() =>
                        reward("skip_level_reward", () => {
                          save.best[r.id] = save.best[r.id] || 1;
                          persist();
                          go("map");
                        })
                      }
                    >
                      跳过本关 ›
                    </button>
                  )}
                </>
              ) : modal === "timeout" ? (
                <>
                  <h2>差一点就完美收官了</h2>
                  <button
                    className="primary"
                    onClick={() =>
                      reward("time_extend_reward", () => {
                        r.left = 60;
                        setModal("");
                      })
                    }
                  >
                    {ads.mode !== "FREE_PASS" ? "▷ " : ""}加时 60 秒
                  </button>
                  <button onClick={() => play(r.id, r.date, r.toy)}>
                    重玩
                  </button>
                  <button
                    onClick={() => {
                      save.zen = true;
                      persist();
                      setModal("");
                    }}
                  >
                    切换禅意模式
                  </button>
                </>
              ) : modal === "debug" ? (
                <>
                  <h2>开发者调试</h2>
                  <button
                    onClick={() => {
                      ads.mode =
                        ads.mode === "FREE_PASS" ? "MOCK_AD" : "FREE_PASS";
                      render();
                    }}
                  >
                    {ads.mode}
                  </button>
                  <button
                    onClick={() => {
                      save.all = true;
                      persist();
                      render();
                    }}
                  >
                    全解锁关卡
                  </button>
                  <pre>
                    {events
                      .slice(-18)
                      .map((e) => e.type + " " + JSON.stringify(e.data))
                      .join("\n")}
                  </pre>
                </>
              ) : (
                <>
                  <h2>{names[locked - 1]}</h2>
                  <button
                    className="primary"
                    onClick={() =>
                      reward("skip_level_reward", () => {
                        for (let i = 1; i < locked; i++)
                          save.best[i] = save.best[i] || 1;
                        persist();
                        play(locked);
                      })
                    }
                  >
                    提前打开 ›
                  </button>
                </>
              )}
            </article>
          </section>
        )}
        {victory && (
          <VictoryOverlay
            before={r.before}
            after={victory.after}
            stars={victory.stars}
            bonus={victory.bonus}
            map={() => go(r.date ? "daily" : "map")}
            next={next}
            showAdBadge={ads.mode !== "FREE_PASS"}
            double={() =>
              reward("room_double_star", () => {
                if (victory.bonus !== 0) return;
                save.stars += victory.amount;
                persist();
                setVictory({ ...victory, bonus: victory.amount });
              })
            }
          />
        )}
        {mock && <MockAdModal end={endMock} />}
      </div>
    </MobileStageShell>
  );
}
