import BeforeAfterSlider from "./BeforeAfterSlider";
export default function VictoryOverlay({
  before,
  after,
  stars,
  bonus,
  next,
  map,
  double,
  showAdBadge = false,
}: {
  before: string;
  after: string;
  stars: number;
  bonus: number;
  next: () => void;
  map: () => void;
  double: () => void;
  showAdBadge?: boolean;
  freeRemaining?: number;
}) {
  return (
    <section className="veil" role="dialog" aria-label="通关结算">
      <article className="paper victory">
        <small>F I E L D　N O T E S</small>
        <h2>收拾妥当</h2>
        <div className="stars">
          {"★".repeat(stars)}
          <span>{"☆".repeat(3 - stars)}</span>
        </div>
        <BeforeAfterSlider before={before} after={after} />
        <div className="captions">
          <span>整理前</span>
          <span>整理后</span>
        </div>
        <div className="actions">
          <button onClick={map}>手账地图</button>
          <button className="primary" onClick={next}>
            下一页 ›
          </button>
        </div>
        <button className="text-btn" disabled={bonus !== 0} onClick={double}>
          {bonus > 0
            ? "✧ 已领取双倍星"
            : bonus === -2
              ? "今天的挑战已更新"
              : bonus < 0
                ? "今日已盖章"
                : (showAdBadge ? "▷ " : "") + "✧ 双倍治愈星"}
        </button>
      </article>
    </section>
  );
}
