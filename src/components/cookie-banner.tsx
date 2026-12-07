"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { TransitionLink } from "@/providers/transition-provider";

const CONSENT_KEY = "brasa:cookies-consent";

export function CookieBanner() {
  const pathname = usePathname();
  const isBio = pathname === "/bio";
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isBio) return;
    try {
      if (localStorage.getItem(CONSENT_KEY)) return;
    } catch {
      /* Ignore storage restrictions */
    }

    let timer: ReturnType<typeof setTimeout> | null = null;
    const show = () => {
      timer = setTimeout(() => setVisible(true), 220);
    };

    if (document.documentElement.dataset.preloader === "done") {
      show();
      return () => {
        if (timer) clearTimeout(timer);
      };
    }

    const onDone = () => show();
    window.addEventListener("brasa:preloader-done", onDone, { once: true });
    return () => {
      window.removeEventListener("brasa:preloader-done", onDone);
      if (timer) clearTimeout(timer);
    };
  }, [isBio]);

  const choose = (value: "accepted" | "essential") => {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* Ignore storage restrictions */
    }
    setVisible(false);
  };

  if (isBio || !visible) return null;

  return (
    <aside className="cookie-banner" role="dialog" aria-label="Preferências de cookies">
      <p>
        Usamos cookies essenciais para manter sua sacola e melhorar sua experiência. Veja nossa{" "}
        <TransitionLink href="/cookies">política de cookies</TransitionLink>.
      </p>
      <div className="cookie-actions">
        <button type="button" className="cookie-btn-ghost" onClick={() => choose("essential")}>
          Só essenciais
        </button>
        <button type="button" className="cookie-btn-accept" onClick={() => choose("accepted")}>
          Aceitar
        </button>
      </div>
    </aside>
  );
}
