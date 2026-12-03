"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { brand, navigation } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { useCart } from "@/providers/cart-provider";
import { Dialog } from "./dialog";
import { CloseIcon, FlameIcon } from "./icons";
import { useMotionEnabled } from "./motion-preference";
export function AdaptiveNavbar() {
  const enabled = useMotionEnabled();
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState("light");
  const [hidden, setHidden] = useState(false);
  useCart();
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    let lastY = window.scrollY;
    let upGestures = 0;
    let lastWheelUp = 0;
    let resetTimer: ReturnType<typeof setTimeout> | null = null;
    let touchStartY = 0;

    const registerUpGesture = () => {
      const now = performance.now();
      if (now - lastWheelUp < 220) {
        lastWheelUp = now;
        return;
      }
      lastWheelUp = now;
      upGestures += 1;
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { upGestures = 0; }, 1800);
      if (upGestures >= 4) {
        setHidden(false);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (window.scrollY <= 60) {
        upGestures = 0;
        setHidden(false);
        return;
      }
      if (e.deltaY > 4) {
        upGestures = 0;
        if (resetTimer) clearTimeout(resetTimer);
        setHidden(true);
      } else if (e.deltaY < -4) {
        registerUpGesture();
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const endY = e.changedTouches[0]?.clientY ?? touchStartY;
      const diff = endY - touchStartY;
      if (window.scrollY <= 60) {
        upGestures = 0;
        setHidden(false);
      } else if (diff < -20) {
        upGestures = 0;
        if (resetTimer) clearTimeout(resetTimer);
        setHidden(true);
      } else if (diff > 20) {
        registerUpGesture();
      }
    };

    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y <= 60) {
          upGestures = 0;
          setHidden(false);
        } else if (y > lastY + 8) {
          upGestures = 0;
          setHidden(true);
        }
        lastY = y;
        const regions = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-tone]"));
        const findAt = (targetY: number) =>
          regions.find((section) => {
            const box = section.getBoundingClientRect();
            return box.top <= targetY + 2 && box.bottom >= targetY - 2;
          }) ||
          regions.filter((section) => section.getBoundingClientRect().top <= targetY).at(-1) ||
          regions[0];

        const current = findAt(60);
        setTone(current?.dataset.navTone || "dark");

        const toHex = (color: string) => {
          const match = color.match(/\d+/g);
          if (!match || match.length < 3) return color;
          return `#${match.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`;
        };

        const resolveBg = (el?: HTMLElement) => {
          if (!el) return "#e73525";
          const bg = getComputedStyle(el).backgroundColor;
          if (!bg || bg === "rgba(0, 0, 0, 0)" || bg === "transparent") return "#fff3db";
          return toHex(bg);
        };

        const topColor = resolveBg(findAt(12));
        const bottomColor = resolveBg(findAt(window.innerHeight - 12));
        let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
        if (!meta) {
          meta = document.createElement("meta");
          meta.name = "theme-color";
          document.head.appendChild(meta);
        }
        if (meta.content !== topColor) meta.content = topColor;
        document.documentElement.style.backgroundColor = topColor;
        document.body.style.backgroundColor = bottomColor;
      });
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      if (resetTimer) clearTimeout(resetTimer);
      window.removeEventListener("scroll", update);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [pathname]);
  useGSAP(() => { if (open && enabled) gsap.from(".menu-card", { y: -18, opacity: 0, scale: 0.96, duration: 0.35, ease: "power3.out" }); }, { scope: root, dependencies: [open, enabled], revertOnUpdate: true });
  return <div ref={root}>
    <header className={`navbar navbar-${tone}${hidden && !open ? " navbar-hidden" : ""}${open ? " navbar-menu-open" : ""}`}>
      <TransitionLink href="/" className="brand-mark" aria-label={`${brand.name} — início`}>{brand.name}<FlameIcon /></TransitionLink>
      <nav aria-label="Navegação principal">
        <TransitionLink href="/cardapio" className="nav-pill nav-pill-red">CARDÁPIO</TransitionLink>
        <button className="nav-pill nav-pill-dark menu-toggle" aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span>{open ? "FECHAR" : "MENU"}</span>
          {open ? <CloseIcon /> : <span className="menu-lines" aria-hidden="true"><i/><i/></span>}
        </button>
      </nav>
    </header>
    <Dialog open={open} onClose={() => setOpen(false)} title="Menu" className="fullscreen-menu">
      <div className="menu-popover">
        <div className="menu-popover-pills">
          <TransitionLink href="/cardapio" className="nav-pill nav-pill-red" onClick={() => setOpen(false)}>CARDÁPIO</TransitionLink>
          <button className="nav-pill nav-pill-red menu-toggle" aria-label="Fechar menu" onClick={() => setOpen(false)}>
            <span>FECHAR</span>
            <CloseIcon />
          </button>
        </div>
        <div className="menu-card">
          <nav aria-label="Todas as páginas">
            {navigation.map((item) => (
              <TransitionLink className="menu-link" href={item.href} key={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)}>
                {item.label}
              </TransitionLink>
            ))}
          </nav>
        </div>
      </div>
    </Dialog>
  </div>;
}
