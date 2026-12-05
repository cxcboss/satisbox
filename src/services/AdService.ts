import { track } from "./AnalyticsService";
export type AdMode = "FREE_PASS" | "MOCK_AD" | "PROD";
export type AdPlacement =
  | "hint_reward"
  | "time_extend_reward"
  | "skip_level_reward"
  | "room_double_star"
  | "level_interstitial";
export interface AdResult {
  completed: boolean;
  placement: AdPlacement;
}
class Ads {
  mode: AdMode = "FREE_PASS";
  last = -Infinity;
  mock?: () => Promise<boolean>;
  sdk?: (p: AdPlacement) => Promise<boolean>;
  async play(placement: AdPlacement): Promise<AdResult> {
    track("ad_trigger", { placement });
    let completed = false;
    try {
      completed =
        this.mode === "FREE_PASS" ||
        !!(await (this.mode === "MOCK_AD"
          ? this.mock?.()
          : this.sdk?.(placement)));
    } catch {}
    track("ad_complete", { placement, completed });
    return { placement, completed };
  }
  async interstitial(level: number) {
    if (level <= 2 || performance.now() - this.last < 90000) return;
    this.last = performance.now();
    await this.play("level_interstitial");
  }
}
export const ads = new Ads();
