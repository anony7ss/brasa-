"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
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
import { ArrowIcon, FlameIcon, IngredientDrawing, StarIcon } from "./icons";
import { useMotionEnabled } from "./motion-preference";
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, MotionPathPlugin, InertiaPlugin, ScrollToPlugin, CustomEase);
CustomEase.create("brasa", "0.22,1,0.36,1");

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
            gsap.from(el, { y: 45, opacity: 0, duration: motionTokens.reveal, ease: "brasa", scrollTrigger: { trigger: el, start: "top 94%", once: true } });
          });
          document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
            SplitText.create(el, { type: "words,chars", onSplit: (self) => gsap.from(self.chars, { yPercent: 75, rotation: 4, opacity: 0, stagger: motionTokens.stagger, duration: 0.65, ease: "brasa", scrollTrigger: { trigger: el, start: "top 93%", once: true } }) });
          });
          document.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
            gsap.fromTo(el, { y: 22, rotation: -3 }, { y: -25, rotation: 3, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 1 } });
          });
        });
      });
      ScrollTrigger.refresh();
    };
    document.fonts.ready.then(setup);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const timer = setTimeout(refresh, 700);
    return () => { disposed = true; clearTimeout(timer); window.removeEventListener("load", refresh); ctx?.revert(); };
  }, [pathname, enabled]);
  return children;
}

export function AnimatedPreloader() {
  const enabled = useMotionEnabled();
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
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
  }, []);

  useGSAP(() => {
    if (!enabled || !mounted || !root.current) return;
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
    if (!ready || !mounted || !root.current) return;
    if (!enabled) {
      setMounted(false);
      return;
    }
    const tl = gsap.timeline({
      onComplete: () => {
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

  if (!mounted) return null;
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
  { kind: "bun", name: "O abraço", text: "Pão brioche macio, borda tostada na chapa. É onde tudo começa." },
  { kind: "lettuce", name: "O frescor", text: "Folhas verdes selecionadas que trazem leveza e crocância." },
  { kind: "tomato", name: "O equilíbrio", text: "Fatia firme de tomate para acender o contraste do sabor." },
  { kind: "cheese", name: "O derretido", text: "Cheddar real derretido na brasa até abraçar a carne." },
  { kind: "meat", name: "O protagonista", text: "Blend angus 160g com crosta caramelizada na brasa viva." },
  { kind: "sauce", name: "O toque final", text: "Molho da casa defumado para ligar tudo até a última mordida." },
];
const storyHighlights = ["160g blend angus", "Brioche tostado na hora", "Molho defumado da casa"];

export function IngredientStory({ full = false }: { full?: boolean }) {
  const enabled = useMotionEnabled();
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    if (!enabled) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const elements = gsap.utils.toArray<HTMLElement>(".ingredient-piece", root.current);
      const captions = gsap.utils.toArray<HTMLElement>(".ingredient-caption", root.current);
      const connectors = gsap.utils.toArray<HTMLElement>(".ingredient-connector", root.current);
      const glow = root.current?.querySelector<HTMLElement>(".ingredient-glow");
      const star = root.current?.querySelector<HTMLElement>(".ingredient-star");
      const badge = root.current?.querySelector<HTMLElement>(".ingredient-badge");
      const cue = root.current?.querySelector<HTMLElement>(".ingredient-cue");
      const closedOffsets = [190, 122, 48, -26, -104, -182];
      const closedTilts = [-3, 2, -2, 3, -2, 2];

      gsap.from(".ingredient-pill, .ingredient-link", {
        y: 18,
        opacity: 0,
        stagger: 0.08,
        duration: 0.55,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
      });

      elements.forEach((el, i) => {
        gsap.set(el, {
          y: closedOffsets[i] ?? (2.5 - i) * 76,
          scale: 1.06,
          rotation: closedTilts[i] ?? 0,
        });
      });
      gsap.set(captions, { opacity: 0, x: -20, scale: 0.92 });
      gsap.set(connectors, { scaleX: 0, transformOrigin: "left center" });
      if (glow) gsap.set(glow, { scale: 0.72, opacity: 0.45 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=1050",
          pin: true,
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });

      if (cue) tl.to(cue, { opacity: 0, y: -8, duration: 0.2 }, 0);
      if (glow) tl.to(glow, { scale: 1.15, opacity: 0.95, duration: 0.9, ease: "power1.out" }, 0.04);
      if (star) tl.to(star, { rotation: 160, scale: 1.15, duration: 1, ease: "none" }, 0);
      if (badge) tl.to(badge, { rotation: -6, y: -14, duration: 0.85, ease: "power2.out" }, 0.08);

      elements.forEach((el, i) => {
        const closedY = closedOffsets[i] ?? (2.5 - i) * 76;
        tl.to(
          el,
          {
            motionPath: {
              path: [
                { x: 0, y: closedY },
                { x: (i % 2 ? 1 : -1) * 24, y: closedY * 0.42 },
                { x: 0, y: 0 },
              ],
              curviness: 1.3,
            },
            scale: 1,
            rotation: 0,
            duration: 0.78,
            ease: "power2.out",
          },
          0.04 + i * 0.05,
        );
      });

      connectors.forEach((line, i) => {
        tl.to(line, { scaleX: 1, duration: 0.28, ease: "power2.out" }, 0.2 + i * 0.07);
      });

      captions.forEach((card, i) => {
        tl.to(
          card,
          { opacity: 1, x: 0, scale: 1, duration: 0.36, ease: "back.out(1.5)" },
          0.24 + i * 0.07,
        );
      });

      tl.to({}, { duration: 0.14 });
    });
    mm.add("(max-width: 1023px)", () => {
      const elements = gsap.utils.toArray<HTMLElement>(".ingredient-piece", root.current);
      const captions = gsap.utils.toArray<HTMLElement>(".ingredient-caption", root.current);
      const closedOffsets = [196, 124, 48, -26, -104, -184];

      elements.forEach((el, i) => {
        gsap.set(el, { y: closedOffsets[i] ?? (2.5 - i) * 78, scale: 0.98 });
      });
      gsap.set(captions, { opacity: 0, x: -16, scale: 0.94 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".ingredient-stack",
          start: "top 68%",
          end: "bottom 75%",
          scrub: 0.45,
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
      <span className="eyebrow ingredient-eyebrow">ARQUITETURA DA BRASA · 06 CAMADAS</span>
      <h2 data-split>O sabor tem<br /><em>camadas.</em></h2>
      <p>Cada camada entra na temperatura certa para equilibrar crocância, acidez e suculência — do primeiro contato ao último molho.</p>
      <div className="ingredient-pills">
        {storyHighlights.map((item) => <span key={item} className="ingredient-pill">{item}</span>)}
      </div>
      <div className="ingredient-actions">
        <TransitionLink href={full ? "/cardapio" : "/ingredientes"} className="text-link ingredient-link">
          {full ? "Montar meu pedido" : "Conhecer os ingredientes"} <ArrowIcon />
        </TransitionLink>
        <span className="ingredient-cue">Role para abrir o burger ↓</span>
      </div>
    </div>
    <div className="ingredient-stage">
      <div className="ingredient-glow" aria-hidden="true" />
      <div className="ingredient-badge" aria-hidden="true">
        <FlameIcon />
        <span>06 CAMADAS<br />NA BRASA</span>
      </div>
      <div className="ingredient-stack">
        {layers.map((layer, index) => (
          <div className="ingredient-row" key={layer.kind}>
            <div className="ingredient-piece"><IngredientDrawing kind={layer.kind} /></div>
            <span className="ingredient-connector" aria-hidden="true" />
            <div className="ingredient-caption">
              <span className="ingredient-index">0{index + 1}</span>
              <div>
                <h3>{layer.name}</h3>
                <p>{layer.text}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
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
