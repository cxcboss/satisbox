import { save } from "../services/SaveManager";
class AudioEngine {
  ctx?: AudioContext;
  beat = 0;
  timer = 0;
  paused = false;
  lastNoise = 0;
  wake() {
    if (!this.ctx) {
      try {
        this.ctx = new AudioContext();
        this.timer = window.setInterval(() => this.music(), 390);
      } catch {
        return;
      }
    }
    if (!this.paused && !document.hidden && this.ctx.state === "suspended")
      void this.ctx.resume().catch(() => {});
  }
  pause(value: boolean) {
    this.paused = value;
    if (this.ctx) {
      const action =
        value || document.hidden ? this.ctx.suspend() : this.ctx.resume();
      void action.catch(() => {});
    }
  }
  tone(
    hz: number,
    seconds: number,
    volume: number,
    delay = 0,
    kind: OscillatorType = "sine",
    end = hz,
  ) {
    const c = this.ctx;
    if (!c || this.paused || document.hidden) return;
    const o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + delay,
      k = 0.95 + Math.random() * 0.1;
    o.type = kind;
    o.frequency.setValueAtTime(hz * k, t);
    o.frequency.exponentialRampToValueAtTime(end * k, t + seconds);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + seconds + 0.01);
  }
  music() {
    if (!save.bgm || this.paused || document.hidden) return;
    const chords = [
        [60, 64, 67, 71],
        [57, 60, 64, 67],
        [53, 57, 60, 64],
        [55, 59, 62, 64],
      ],
      i = this.beat++ % 32,
      hz =
        440 *
        2 ** ((chords[i >> 3][[0, 2, 1, 3, 1, 2, 3, 2][i % 8]] - 69) / 12);
    this.tone(hz, 0.64, 0.05);
  }
  noise(d: number, v: number, f: number) {
    const c = this.ctx;
    if (!c || !save.sfx || this.paused || document.hidden) return;
    const b = c.createBuffer(1, Math.ceil(c.sampleRate * d), c.sampleRate),
      a = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < a.length; i++) {
      last = 0.88 * last + 0.12 * (Math.random() * 2 - 1);
      a[i] = last * 4 * (1 - i / a.length) ** 2;
    }
    const s = c.createBufferSource(),
      g = c.createGain(),
      filter = c.createBiquadFilter();
    s.buffer = b;
    filter.type = "lowpass";
    filter.frequency.value = f;
    g.gain.value = v;
    s.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    s.start();
  }
  playPickup() {
    if (save.sfx) this.tone(400, 0.08, 0.09, 0, "sine", 710);
  }
  playSnap(combo = 0) {
    if (save.sfx) {
      const n = [523, 587, 659, 784, 880][combo % 5];
      this.tone(n, 0.23, 0.13);
      this.tone(n * 2, 0.075, 0.026);
    }
  }
  playKeycapClick() {
    if (save.sfx) {
      this.noise(0.034, 0.35, 5600);
      this.tone(154, 0.056, 0.09, 0.027, "triangle", 93);
    }
  }
  playSlice() {
    this.noise(0.12, 0.36, 6500);
  }
  playPop() {
    if (save.sfx) this.tone(520, 0.11, 0.18, 0, "sine", 86);
  }
  playSpray() {
    this.noise(0.14, 0.22, 8000);
  }
  updateScrub(speed: number) {
    if (performance.now() - this.lastNoise < 65) return;
    this.lastNoise = performance.now();
    this.noise(
      0.14,
      0.13 + Math.min(speed, 22) * 0.007,
      400 + Math.min(speed, 30) * 95,
    );
  }
  playSwitch() {
    if (save.sfx) {
      this.tone(880, 0.032, 0.08, 0, "square", 230);
      this.noise(0.05, 0.21, 2200);
    }
  }
  playVictory() {
    if (save.sfx)
      [523, 659, 784, 988, 1175].forEach((n, i) =>
        this.tone(n, 0.59, 0.09, i * 0.085),
      );
  }
}
export const audio = new AudioEngine();
