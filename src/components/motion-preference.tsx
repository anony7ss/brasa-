"use client";
import { useEffect, useSyncExternalStore } from "react";
const eventName = "brasa:motion-preference";
function enabled() {
  try {
    return localStorage.getItem("brasa:motion") !== "reduce";
  } catch {
    return true;
  }
}
function subscribe(callback: () => void) {
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", callback);
  return () => { window.removeEventListener(eventName, callback); window.removeEventListener("storage", callback); };
}
export function useMotionEnabled() { return useSyncExternalStore(subscribe, enabled, () => true); }
export function MotionPreference() {
  const active = useMotionEnabled();
  useEffect(() => { document.documentElement.dataset.motion = active ? "full" : "reduce"; }, [active]);
  return <button className="motion-preference" aria-pressed={active} onClick={() => {
    try { localStorage.setItem("brasa:motion", active ? "reduce" : "full"); } catch { return; }
    window.dispatchEvent(new Event(eventName));
  }}><span className="motion-indicator" aria-hidden="true"/>{active ? "Reduzir movimento" : "Ativar animações"}</button>;
}
