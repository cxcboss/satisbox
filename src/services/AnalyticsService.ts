export const events: {
  type: string;
  time: number;
  data: Record<string, unknown>;
}[] = [];
export function track(type: string, data: Record<string, unknown> = {}) {
  events.push({ type, time: Date.now(), data });
  if (events.length > 300) events.shift();
  console.debug("[SatisBox]", type, data);
}
