"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const DEFAULT_COLOR = "#e73525";

function getThemeColorAtY(sections: HTMLElement[], probeY: number, fallback: string): string {
  for (let i = sections.length - 1; i >= 0; i--) {
    const box = sections[i].getBoundingClientRect();
    if (box.top <= probeY && box.bottom > probeY) {
      return sections[i].getAttribute("data-theme-color") || fallback;
    }
  }
  return fallback;
}

export default function ThemeColor() {
  const pathname = usePathname();
  const topEdgeRef = useRef<HTMLDivElement>(null);
  const bottomEdgeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    let lastTop = "";
    let lastBottom = "";
    let lastBg = "";
    let sections = Array.from(document.querySelectorAll<HTMLElement>("[data-theme-color]"));

    const update = () => {
      rafId = 0;
      if (sections.length === 0) {
        sections = Array.from(document.querySelectorAll<HTMLElement>("[data-theme-color]"));
      }
      if (sections.length === 0) return;

      const firstColor = sections[0].getAttribute("data-theme-color") || DEFAULT_COLOR;
      const lastColor = sections[sections.length - 1].getAttribute("data-theme-color") || firstColor;

      const vv = window.visualViewport;
      const viewportHeight = vv ? vv.height : window.innerHeight;
      const offsetTop = vv ? vv.offsetTop : 0;

      const topProbeY = offsetTop + 6;
      const bottomProbeY = offsetTop + viewportHeight - 6;

      const scrollY = window.scrollY;
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - viewportHeight);

      const topColor =
        scrollY <= 2
          ? firstColor
          : getThemeColorAtY(sections, topProbeY, firstColor);

      const bottomColor =
        scrollY >= maxScroll - 2
          ? lastColor
          : getThemeColorAtY(sections, bottomProbeY, lastColor);

      const pageBg = scrollY > maxScroll * 0.5 ? bottomColor : topColor;

      if (topColor !== lastTop) {
        lastTop = topColor;
        const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
        meta?.setAttribute("content", topColor);
        if (topEdgeRef.current) {
          topEdgeRef.current.style.backgroundColor = topColor;
        }
      }

      if (bottomColor !== lastBottom) {
        lastBottom = bottomColor;
        if (bottomEdgeRef.current) {
          bottomEdgeRef.current.style.backgroundColor = bottomColor;
        }
      }

      if (pageBg !== lastBg) {
        lastBg = pageBg;
        document.documentElement.style.backgroundColor = pageBg;
        document.body.style.backgroundColor = pageBg;
      }
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(update);
    };

    update();
    const timer = setTimeout(update, 120);

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.visualViewport?.addEventListener("resize", scheduleUpdate, { passive: true });
    window.visualViewport?.addEventListener("scroll", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(timer);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.visualViewport?.removeEventListener("resize", scheduleUpdate);
      window.visualViewport?.removeEventListener("scroll", scheduleUpdate);
    };
  }, [pathname]);

  return (
    <>
      <div ref={topEdgeRef} className="safe-area-edge safe-area-edge-top" aria-hidden="true" />
      <div ref={bottomEdgeRef} className="safe-area-edge safe-area-edge-bottom" aria-hidden="true" />
    </>
  );
}
