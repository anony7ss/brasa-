"use client";
import { createContext, useCallback, useContext, useEffect, useRef, type ReactNode, type ComponentProps } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotionEnabled } from "@/components/motion-preference";
gsap.registerPlugin(ScrollTrigger);

const TransitionContext = createContext<(href: string) => void>(() => {});

export function TransitionProvider({ children }: { children: ReactNode }) {
  const enabled = useMotionEnabled();
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const covered = useRef(false);
  const routeChanged = useRef(false);
  const fallback = useRef<ReturnType<typeof setTimeout> | null>(null);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const runReveal = useCallback(() => {
    if (!curtain.current) return;
    if (fallback.current) clearTimeout(fallback.current);
    if (settleTimer.current) clearTimeout(settleTimer.current);

    const startExit = () => {
      if (!curtain.current) return;
      if (document.querySelector(".not-found[role='status']")) {
        settleTimer.current = setTimeout(startExit, 60);
        return;
      }
      gsap.killTweensOf(curtain.current);
      gsap.to(curtain.current, {
        yPercent: 105,
        borderTopLeftRadius: "50% 24vh",
        borderTopRightRadius: "50% 24vh",
        duration: 0.45,
        ease: "power3.inOut",
        onComplete: () => {
          busy.current = false;
          covered.current = false;
          routeChanged.current = false;
          gsap.set(curtain.current, {
            visibility: "hidden",
            yPercent: -105,
            borderTopLeftRadius: "0px",
            borderTopRightRadius: "0px",
            borderBottomLeftRadius: "50% 24vh",
            borderBottomRightRadius: "50% 24vh",
          });
          ScrollTrigger.refresh();
          requestAnimationFrame(() => document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true }));
        },
      });
    };

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        settleTimer.current = setTimeout(startExit, 90);
      });
    });
  }, []);

  useEffect(() => {
    if (!busy.current) return;
    routeChanged.current = true;
    if (covered.current) {
      runReveal();
    }
    return () => {
      if (fallback.current) clearTimeout(fallback.current);
      if (settleTimer.current) clearTimeout(settleTimer.current);
    };
  }, [pathname, runReveal]);

  const navigate = useCallback((href: string) => {
    if (href === pathname || busy.current) return;
    if (!enabled) { router.push(href); return; }

    busy.current = true;
    covered.current = false;
    routeChanged.current = false;
    router.prefetch(href);

    if (fallback.current) clearTimeout(fallback.current);
    if (settleTimer.current) clearTimeout(settleTimer.current);

    gsap.killTweensOf(curtain.current);
    gsap.set(curtain.current, {
      visibility: "visible",
      yPercent: -105,
      borderTopLeftRadius: "0px",
      borderTopRightRadius: "0px",
      borderBottomLeftRadius: "50% 24vh",
      borderBottomRightRadius: "50% 24vh",
    });

    gsap.to(curtain.current, {
      yPercent: 0,
      borderBottomLeftRadius: "0px",
      borderBottomRightRadius: "0px",
      duration: 0.42,
      ease: "power3.inOut",
      onComplete: () => {
        covered.current = true;
        if (routeChanged.current) {
          runReveal();
        } else {
          router.push(href);
          fallback.current = setTimeout(runReveal, 3500);
        }
      },
    });
  }, [pathname, router, runReveal, enabled]);

  return (
    <TransitionContext value={navigate}>
      {children}
      <div ref={curtain} className="route-curtain" aria-hidden="true" />
    </TransitionContext>
  );
}

export function TransitionLink({ href, onClick, onMouseEnter, children, ...props }: ComponentProps<typeof Link>) {
  const navigate = useContext(TransitionContext);
  const router = useRouter();
  return (
    <Link
      href={href}
      {...props}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (typeof href === "string" && href.startsWith("/")) router.prefetch(href);
      }}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || props.target === "_blank" || typeof href !== "string" || !href.startsWith("/") || href.includes("#")) return;
        e.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </Link>
  );
}
