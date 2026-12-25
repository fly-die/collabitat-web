import { useSyncExternalStore } from "react";

// From this width on the tabs are a rail and the screens use the window; the same step as in the styles.
const WIDE_WINDOW_QUERY = "(min-width: 56rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia?.(WIDE_WINDOW_QUERY);
  query?.addEventListener?.("change", onChange);
  return () => query?.removeEventListener?.("change", onChange);
}

const isWideWindow = () => window.matchMedia?.(WIDE_WINDOW_QUERY).matches === true;

// Whether the window is as wide as a computer's. Only for what a phone should not carry at all;
// how things are laid out stays with the styles.
export function useWideWindow() {
  return useSyncExternalStore(subscribe, isWideWindow);
}
