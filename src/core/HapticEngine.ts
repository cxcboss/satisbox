import { save } from "../services/SaveManager";
export function pulse(ms = 10) {
  if (
    save.haptic &&
    navigator.vibrate &&
    navigator.userActivation?.hasBeenActive
  )
    navigator.vibrate(ms);
}
