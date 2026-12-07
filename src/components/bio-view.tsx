"use client";

import { useState } from "react";
import Image from "next/image";
import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon } from "./icons";
import { OrganicDivider } from "./sections";

const bioUnits = [
  { name: "SALAMANCA PINHAIS", sub: "Pedir agora · Delivery & Retirada", href: "/cardapio" },
  { name: "SALAMANCA BATEL", sub: "Pedir agora · Delivery & Retirada", href: "/cardapio" },
  { name: "SALAMANCA CA'DORE", sub: "Pedir agora · Balcão & Delivery", href: "/cardapio" },
];

export function BioView() {
  const [shared, setShared] = useState(false);

  const shareBio = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: `${brand.name} — Links`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setShared(true);
      setTimeout(() => setShared(false), 2200);
    } catch {
      /* Ignore cancelled share/clipboard */
    }
  };

  return (
    <section className="bio-page" data-nav-tone="light" data-theme-color="#e73525">
      <div className="bio-shell">
        <div className="bio-top-bar">
          <TransitionLink href="/cardapio" className="bio-pill-action">
            Ver cardápio <ArrowIcon />
          </TransitionLink>
          <button type="button" className="bio-pill-action" onClick={shareBio} aria-label="Compartilhar links">
            {shared ? "Link copiado!" : "Compartilhar"}
          </button>
        </div>

        <div className="bio-profile">
          <div className="bio-avatar">
            <Image src="/images/salamanca-logo.webp" alt={`${brand.name} Smash Burgers`} width={120} height={110} loading="eager" />
          </div>
          <h1>{brand.name} Smash Burgers</h1>
          <p>Faça seu pedido ↓</p>
        </div>

        <nav className="bio-links" aria-label="Links das unidades Salamanca">
          {bioUnits.map((unit) => (
            <TransitionLink key={unit.name} href={unit.href} className="bio-link-card">
              <div>
                <strong>{unit.name}</strong>
                <span>{unit.sub}</span>
              </div>
              <ArrowIcon />
            </TransitionLink>
          ))}
          <TransitionLink href="/ingredientes" className="bio-link-card is-accent">
            <div>
              <strong>POR DENTRO DA CHAPA</strong>
              <span>Conheça nossos ingredientes e camadas</span>
            </div>
            <ArrowIcon />
          </TransitionLink>
        </nav>

        <div className="bio-socials" aria-label="Canais de contato">
          {brand.instagram && (
            <a
              href={brand.instagram.startsWith("http") ? brand.instagram : `https://${brand.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="bio-social-btn"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
          )}
          {brand.whatsapp && (
            <a
              href={`https://wa.me/${brand.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="bio-social-btn"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L4 20l1.1-4.3A8.5 8.5 0 1 1 21 11.5Z" />
              </svg>
            </a>
          )}
          <TransitionLink href="/contato" aria-label="Contato" className="bio-social-btn">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
          </TransitionLink>
        </div>
      </div>
      <OrganicDivider className="bio-divider" />
    </section>
  );
}
