"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { CustomEase } from "gsap/CustomEase";
import { motionTokens } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon, IngredientDrawing, StarIcon } from "./icons";
import { useMotionEnabled } from "./motion-preference";
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, MotionPathPlugin, InertiaPlugin, ScrollToPlugin, CustomEase);
CustomEase.create("brasa", "0.22,1,0.36,1");
ScrollTrigger.config({ ignoreMobileResize: true });
gsap.ticker.lagSmoothing(500, 33);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const enabled = useMotionEnabled();
  useEffect(() => {
    if (!enabled) return;
    const media = gsap.matchMedia();
    let dispose: (() => void) | undefined;
    let cancelled = false;
    media.add("(min-width: 1024px) and (pointer: fine)", () => {
      let inactive = false;
      import("lenis").then(({ default: Lenis }) => {
        if (cancelled || inactive) return;
        const lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false, autoRaf: false, anchors: true });
        const tick = (time: number) => { if (!document.hidden) lenis.raf(time * 1000); };
        const lock = (event: Event) => (event as CustomEvent<boolean>).detail ? lenis.stop() : lenis.start();
        lenis.on("scroll", ScrollTrigger.update);
        gsap.ticker.add(tick);
        window.addEventListener("brasa:scroll-lock", lock);
        ScrollTrigger.refresh();
        dispose = () => { gsap.ticker.remove(tick); lenis.destroy(); window.removeEventListener("brasa:scroll-lock", lock); };
      });
      return () => { inactive = true; dispose?.(); };
    });
    return () => { cancelled = true; media.revert(); };
  }, [enabled]);
  useEffect(() => {
    if (!enabled) return;
    let disposed = false;
    let ctx: gsap.Context | undefined;
    const setup = () => {
      if (disposed) return;
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();
        mm.add("all", () => {
          document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
            gsap.from(el, { y: 45, opacity: 0, force3D: true, duration: motionTokens.reveal, ease: "brasa", scrollTrigger: { trigger: el, start: "top 94%", once: true } });
          });
          document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
            SplitText.create(el, { type: "words,chars", onSplit: (self) => gsap.from(self.chars, { yPercent: 75, rotation: 4, opacity: 0, force3D: true, stagger: motionTokens.stagger, duration: 0.65, ease: "brasa", scrollTrigger: { trigger: el, start: "top 93%", once: true } }) });
          });
          document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
            gsap.fromTo(el, { y: 22, rotation: -3, force3D: true }, { y: -25, rotation: 3, force3D: true, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.5 } });
          });
          const scrollStars = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll-star]"));
          if (scrollStars.length) {
            const starTrackers = scrollStars.map((el) => {
              const base = Number(gsap.getProperty(el, "rotation")) || 0;
              gsap.set(el, { transformOrigin: "50% 50%", force3D: true });
              return {
                base,
                setRotation: gsap.quickTo(el, "rotation", { duration: 0.25, ease: "power2.out" }),
              };
            });
            ScrollTrigger.create({
              start: 0,
              end: "max",
              onUpdate: (self) => {
                const delta = self.scroll() * 0.28;
                for (const tracker of starTrackers) {
                  tracker.setRotation(tracker.base + delta);
                }
              },
            });
          }
          const heroBurger = document.querySelector<HTMLElement>(".hero-burger");
          if (heroBurger && window.matchMedia("(min-width: 1024px)").matches) {
            const playBurgerEntry = () => {
              if (disposed) return;
              gsap.fromTo(
                heroBurger,
                { y: 95, scale: 0.88, opacity: 0, force3D: true },
                { y: 0, scale: 1, opacity: 1, duration: 0.85, delay: 0.45, ease: "back.out(1.25)", force3D: true },
              );
            };
            if (document.documentElement.dataset.preloader === "done") {
              playBurgerEntry();
            } else {
              gsap.set(heroBurger, { y: 95, scale: 0.88, opacity: 0 });
              window.addEventListener("brasa:preloader-done", playBurgerEntry, { once: true });
            }
          }
        });
      });
      ScrollTrigger.refresh();
    };
    document.fonts.ready.then(setup);
    let refreshRaf = 0;
    const refresh = () => {
      cancelAnimationFrame(refreshRaf);
      refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    window.addEventListener("load", refresh, { passive: true });
    return () => { disposed = true; cancelAnimationFrame(refreshRaf); window.removeEventListener("load", refresh); ctx?.revert(); };
  }, [pathname, enabled]);
  return children;
}

export function AnimatedPreloader() {
  const pathname = usePathname();
  const isBio = pathname === "/bio";
  const enabled = useMotionEnabled();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(!isBio);
  const [ready, setReady] = useState(isBio);

  useEffect(() => {
    if (isBio) {
      document.documentElement.dataset.preloader = "done";
      window.dispatchEvent(new Event("brasa:preloader-done"));
      return;
    }
    let disposed = false;
    const minWait = new Promise((resolve) => setTimeout(resolve, 1950));
    const images = Array.from(document.images);
    const assets = Promise.allSettled([
      document.fonts.ready,
      ...images.map((img) => (img.complete ? img.decode().catch(() => {}) : new Promise<void>((res) => { img.addEventListener("load", () => res(), { once: true }); img.addEventListener("error", () => res(), { once: true }); }))),
    ]);
    const maxTimeout = setTimeout(() => {
      if (!disposed) setReady(true);
    }, 3600);

    Promise.all([minWait, assets]).then(() => {
      if (!disposed) setReady(true);
    });

    return () => {
      disposed = true;
      clearTimeout(maxTimeout);
    };
  }, [isBio]);

  useGSAP(() => {
    if (isBio || !enabled || !mounted || !root.current) return;
    gsap.fromTo(
      ".loader-layer",
      { y: -55, opacity: 0, scale: 0.88, rotation: -4 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        rotation: 0,
        stagger: { each: 0.2, from: "end" },
        duration: 0.5,
        ease: "back.out(1.7)",
      },
    );
    gsap.fromTo(bar.current, { scaleX: 0 }, {
      scaleX: 0.9,
      duration: 1.85,
      ease: "power1.inOut",
    });
  }, { scope: root, dependencies: [enabled, mounted] });

  useGSAP(() => {
    if (isBio || !ready || !mounted || !root.current) return;
    if (!enabled) {
      document.documentElement.dataset.preloader = "done";
      window.dispatchEvent(new Event("brasa:preloader-done"));
      setMounted(false);
      return;
    }
    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.dataset.preloader = "done";
        window.dispatchEvent(new Event("brasa:preloader-done"));
        setMounted(false);
        ScrollTrigger.refresh();
      },
    });
    tl.to(bar.current, { scaleX: 1, duration: 0.25, ease: "power2.out" })
      .to(root.current, {
        yPercent: -105,
        borderBottomLeftRadius: "50% 18vh",
        borderBottomRightRadius: "50% 18vh",
        duration: 0.6,
        ease: "power3.inOut",
        delay: 0.28,
      });
  }, { scope: root, dependencies: [ready, enabled, mounted] });

  if (isBio || !mounted) return null;
  return (
    <div className="preloader" ref={root} aria-hidden="true">
      <div className="loader-stack">
        {["bun", "lettuce", "tomato", "cheese", "meat"].map((kind) => (
          <IngredientDrawing key={kind} kind={kind} className="loader-layer" />
        ))}
      </div>
      <span className="loader-label">{ready ? "BRASA PRONTA!" : "ACENDENDO A BRASA..."}</span>
      <div className="loader-progress" ref={bar} />
    </div>
  );
}

const layers = [
  { kind: "bun", name: "O abraço", text: "Pão macio, borda tostada. É onde tudo começa." },
  { kind: "lettuce", name: "O frescor", text: "Folhas que trazem leveza e aquela crocância." },
  { kind: "tomato", name: "O equilíbrio", text: "Uma fatia de acidez para acender o sabor." },
  { kind: "cheese", name: "O derretido", text: "Queijo que encontra a carne e vira abraço." },
  { kind: "meat", name: "O protagonista", text: "A crosta da carne dá o tom da mordida." },
  { kind: "sauce", name: "O toque final", text: "Molho para ligar tudo. Até a última mordida." },
];

export function IngredientStory({ full = false }: { full?: boolean }) {
  const enabled = useMotionEnabled();
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!enabled) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const elements = gsap.utils.toArray<HTMLElement>(".ingredient-piece", root.current);
      const captions = gsap.utils.toArray<HTMLElement>(".ingredient-caption", root.current);
      const star = root.current?.querySelector<HTMLElement>(".ingredient-star");
      const closedOffsets = [236, 156, 68, -22, -114, -198];

      elements.forEach((el, i) => {
        gsap.set(el, { y: closedOffsets[i] ?? (2.5 - i) * 76, scale: 1.04, rotation: 0 });
      });
      gsap.set(captions, { opacity: 0, x: -20, scale: 0.94 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=1000",
          pin: true,
          scrub: 0.65,
          invalidateOnRefresh: true,
        },
      });

      if (star) tl.to(star, { rotation: 140, duration: 1, ease: "none" }, 0);

      elements.forEach((el, i) => {
        const closedY = closedOffsets[i] ?? (2.5 - i) * 76;
        tl.to(
          el,
          {
            motionPath: {
              path: [
                { x: 0, y: closedY },
                { x: (i % 2 ? 1 : -1) * 22, y: closedY * 0.42 },
                { x: 0, y: 0 },
              ],
              curviness: 1.3,
            },
            scale: 1,
            rotation: 0,
            duration: 0.8,
            ease: "power2.out",
          },
          0.04 + i * 0.045,
        );
      });

      tl.to(
        captions,
        { opacity: 1, x: 0, scale: 1, stagger: 0.08, duration: 0.4, ease: "back.out(1.4)" },
        0.2,
      );
      tl.to({}, { duration: 0.14 });
    });
    mm.add("(max-width: 1023px)", () => {
      const elements = gsap.utils.toArray<HTMLElement>(".ingredient-piece", root.current);
      const captions = gsap.utils.toArray<HTMLElement>(".ingredient-caption", root.current);
      const closedOffsets = [262, 162, 58, -46, -150, -252];

      elements.forEach((el, i) => {
        gsap.set(el, { y: closedOffsets[i] ?? (2.5 - i) * 84, scale: 0.98 });
      });
      gsap.set(captions, { opacity: 0, x: -16, scale: 0.95 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".ingredient-stack",
          start: "top 40%",
          end: "+=340",
          scrub: 0.4,
          invalidateOnRefresh: true,
        },
      });
      elements.forEach((el, i) => {
        tl.to(el, { y: 0, scale: 1, duration: 0.65, ease: "power2.out" }, i * 0.04);
      });
      tl.to(captions, { opacity: 1, x: 0, scale: 1, stagger: 0.06, duration: 0.35, ease: "back.out(1.3)" }, 0.16);
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [enabled], revertOnUpdate: true });
  return <section className={`ingredient-story ${full ? "full-story" : ""}`} ref={root} data-nav-tone="light" data-theme-color="#471c24">
    <div className="ingredient-heading">
      <h2 data-split>O sabor tem<br /><em>camadas.</em></h2>
      <p>Cada camada entra na temperatura certa para equilibrar crocância, acidez e suculência — do primeiro contato ao último molho.</p>
      <TransitionLink href={full ? "/cardapio" : "/ingredientes"} className="text-link ingredient-link">
        {full ? "Montar meu pedido" : "Conhecer os ingredientes"} <ArrowIcon />
      </TransitionLink>
    </div>
    <div className="ingredient-stack">
      {layers.map((layer) => (
        <div className="ingredient-row" key={layer.kind}>
          <div className="ingredient-piece">
            <Image
              src={`/images/ingredients/${layer.kind}.webp`}
              alt={layer.name}
              width={720}
              height={340}
              sizes="(max-width: 767px) 52vw, 28vw"
              loading="eager"
            />
          </div>
          <div className="ingredient-caption"><h3>{layer.name}</h3><p>{layer.text}</p></div>
        </div>
      ))}
    </div>
    <StarIcon className="ingredient-star" />
  </section>;
}

export function StickerInteraction({ children, className = "" }: { children: ReactNode; className?: string }) {
  const enabled = useMotionEnabled();
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const element = ref.current;
    if (!element || !enabled || !matchMedia("(pointer: fine)").matches) return;
    const state = { x: 0, y: 0 };
    InertiaPlugin.track(state, "x,y");
    const move = (e: PointerEvent) => {
      const box = element.getBoundingClientRect();
      state.x = (e.clientX - box.left - box.width / 2) * 0.2;
      state.y = (e.clientY - box.top - box.height / 2) * 0.2;
      gsap.to(element, { x: state.x, y: state.y, rotation: state.x / 3, duration: 0.2, overwrite: true });
    };
    const leave = () => { gsap.to(state, { inertia: { x: { velocity: "auto", end: 0 }, y: { velocity: "auto", end: 0 }, duration: { min: 0.3, max: 0.8 } }, onUpdate: () => gsap.set(element, { x: state.x, y: state.y, rotation: state.x / 3 }) }); };
    element.addEventListener("pointermove", move); element.addEventListener("pointerleave", leave);
    return () => { InertiaPlugin.untrack(state); gsap.killTweensOf(state); element.removeEventListener("pointermove", move); element.removeEventListener("pointerleave", leave); };
  }, { scope: ref, dependencies: [enabled], revertOnUpdate: true });
  return <div ref={ref} className={`sticker ${className}`}>{children}</div>;
}
export function BackToTop() {
  const enabled = useMotionEnabled();
  return <button className="top-button" onClick={() => { if (!enabled) window.scrollTo(0, 0); else gsap.to(window, { scrollTo: 0, duration: 0.9, ease: "power3.inOut", onComplete: () => document.getElementById("main")?.focus({ preventScroll: true }) }); }}>Lá pra cima <span aria-hidden="true">↑</span></button>;
}
