"use client";
import { useEffect, useSyncExternalStore } from "react";
const eventName = "brasa:motion-preference";
function enabled() {
  try {
    const preference = localStorage.getItem("brasa:motion");
    if (preference === "full") return true;
    if (preference === "reduce") return false;
  } catch { /* The system preference remains the fallback. */ }
  return !matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function subscribe(callback: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", callback);
  return () => { query.removeEventListener("change", callback); window.removeEventListener(eventName, callback); window.removeEventListener("storage", callback); };
}
export function useMotionEnabled() { return useSyncExternalStore(subscribe, enabled, () => false); }
export function MotionPreference() {
  const active = useMotionEnabled();
  useEffect(() => { document.documentElement.dataset.motion = active ? "full" : "reduce"; }, [active]);
  return <button className="motion-preference" aria-pressed={active} onClick={() => {
    try { localStorage.setItem("brasa:motion", active ? "reduce" : "full"); } catch { return; }
    window.dispatchEvent(new Event(eventName));
  }}><span className="motion-indicator" aria-hidden="true"/>{active ? "Reduzir movimento" : "Ativar animações"}</button>;
}
