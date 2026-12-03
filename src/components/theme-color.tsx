"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ThemeColor() {
  const pathname = usePathname();

  useEffect(() => {
    const update = () => {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
      const element = document.elementFromPoint(window.innerWidth / 2, 5);
      const section = element?.closest<HTMLElement>("[data-theme-color]");
      const color = section?.getAttribute("data-theme-color") || "#e73525";
      meta?.setAttribute("content", color);
      document.documentElement.style.backgroundColor = color;
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  return null;
}
