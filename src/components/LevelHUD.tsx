import ToolIcon from "./ToolIcon";
export type Badge = { showAdBadge?: boolean; freeRemaining?: number };
export function Tool({
  icon,
  name,
  action,
  badge = false,
}: {
  icon: string;
  name: string;
  action: () => void;
  badge?: boolean;
}) {
  return (
    <button className="tool" aria-label={name} title={name} onClick={action}>
      <ToolIcon icon={icon} />
      {badge && <small>▷</small>}
    </button>
  );
}
type Props = Badge & {
  name: string;
  id: number;
  progress: number;
  seconds: number | null;
  exit: () => void;
  replay: () => void;
  hint: () => void;
  settings: () => void;
};
export default function LevelHUD(p: Props) {
  return (
    <header className="hud">
      <div className="hud-row">
        <Tool icon="‹" name="关卡地图" action={p.exit} />
        <span className="folio">
          {String(p.id).padStart(2, "0")} <i>／</i> 08
        </span>
        <div className="spacer" />
        {p.seconds !== null && (
          <time>
            {Math.floor(p.seconds / 60)}:
            {String(p.seconds % 60).padStart(2, "0")}
          </time>
        )}
        <Tool icon="↺" name="重玩" action={p.replay} />
        <Tool
          icon="✧"
          name="提示"
          action={p.hint}
          badge={p.showAdBadge && !p.freeRemaining}
        />
        <Tool icon="⚙" name="设置" action={p.settings} />
      </div>
      <div className="chapter">
        <span className="rule" />
        <h1>{p.name}</h1>
        <span className="rule" />
      </div>
      <div
        className="meter"
        role="progressbar"
        aria-label="关卡进度"
        aria-valuenow={Math.round(p.progress * 100)}
      >
        <b style={{ width: Math.min(100, p.progress * 100) + "%" }} />
      </div>
    </header>
  );
}
