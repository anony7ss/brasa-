"use client";

import { useEffect, useRef } from "react";

const INTERACTIVE_SELECTOR = 'a, button, summary, input, textarea, select, [role="button"], .product-card';

export function CustomCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const media = window.matchMedia("(pointer: fine) and (hover: hover)");
    if (!media.matches) return;

    const el = cursorRef.current;
    if (!el) return;

    const promoteToTopLayer = () => {
      try {
        if (typeof el.showPopover !== "function") return;
        if (el.matches(":popover-open")) el.hidePopover();
        el.showPopover();
      } catch {
        /* Ignore if element is temporarily disconnected. */
      }
    };

    promoteToTopLayer();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.target instanceof HTMLDialogElement && m.target.hasAttribute("open")) {
          promoteToTopLayer();
          break;
        }
      }
    });
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      curX += (mouseX - curX) * 0.42;
      curY += (mouseY - curY) * 0.42;
      el.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;

      if (Math.abs(mouseX - curX) > 0.15 || Math.abs(mouseY - curY) > 0.15) {
        rafId = requestAnimationFrame(tick);
      } else {
        el.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
        rafId = 0;
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        curX = mouseX;
        curY = mouseY;
        document.documentElement.classList.add("has-custom-cursor");
        el.classList.add("is-visible");
      }
      const target = e.target instanceof Element ? e.target.closest(INTERACTIVE_SELECTOR) : null;
      el.classList.toggle("is-hover", Boolean(target));
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const onDown = () => el.classList.add("is-down");
    const onUp = () => el.classList.remove("is-down");
    const onLeave = () => {
      visible = false;
      el.classList.remove("is-visible", "is-hover", "is-down");
      document.documentElement.classList.remove("has-custom-cursor");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      try {
        if (typeof el.hidePopover === "function" && el.matches(":popover-open")) el.hidePopover();
      } catch {
        /* Ignore cleanup errors. */
      }
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div ref={cursorRef} popover="manual" className="brasa-cursor" aria-hidden="true">
      <span className="brasa-cursor-shape" />
    </div>
  );
}
