"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import QRCode from "qrcode";
import { brand } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { Dialog } from "./dialog";
import { ArrowIcon } from "./icons";
import { OrganicDivider } from "./sections";

export function BioView() {
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    if (!shareOpen) return;
    const url = window.location.href;
    queueMicrotask(() => setShareUrl(url));
    QRCode.toDataURL(url, {
      width: 320,
      margin: 1,
      errorCorrectionLevel: "H",
      color: { dark: "#471c24", light: "#ffffff" },
    })
      .then((data) => setQrDataUrl(data))
      .catch(() => {});
  }, [shareOpen]);

  const copyLink = async () => {
    const url = shareUrl || (typeof window !== "undefined" ? window.location.href : "");
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* Ignore clipboard unavailability */
    }
  };

  return (
    <section className="bio-page" data-nav-tone="light" data-theme-color="#e73525">
      <div className="bio-shell">
        <div className="bio-top-bar">
          <TransitionLink href="/unidades" className="bio-pill-action is-primary">
            Ver unidades <ArrowIcon />
          </TransitionLink>
          <button type="button" className="bio-pill-action" onClick={() => setShareOpen(true)} aria-label="Compartilhar links">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
            Compartilhar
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
          {brand.units.map((unit) => (
            <a
              key={unit.id}
              href={unit.ifoodUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="bio-link-card"
            >
              <div>
                <strong>{unit.name}</strong>
                <span>{unit.sub}</span>
              </div>
              <ArrowIcon />
            </a>
          ))}
          <TransitionLink href="/cardapio" className="bio-link-card is-accent">
            <div>
              <strong>CARDÁPIO ONLINE</strong>
              <span>Monte seu pedido direto no site</span>
            </div>
            <ArrowIcon />
          </TransitionLink>
        </nav>

        <div className="bio-socials" aria-label="Redes sociais e contato">
          {brand.facebook && (
            <a
              href={brand.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="bio-social-btn"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.2H8v3h2.4V21h3.1Z" />
              </svg>
            </a>
          )}
          {brand.instagram && (
            <a
              href={brand.instagram}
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
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L4 20l1.1-4.3A8.5 8.5 0 1 1 21 11.5Z" />
                <path d="M9.5 8.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.2.3-.1.5.4.8 1.2 1.6 2 2 .2.1.4 0 .5-.1l.6-.5c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5v.5c0 .4-.4.9-1 1.1-.8.2-2.2 0-3.8-1-1.6-1-2.8-2.3-3.5-3.8-.5-1.1-.4-2.2 0-2.7Z" />
              </svg>
            </a>
          )}
        </div>
      </div>

      <Dialog open={shareOpen} onClose={() => setShareOpen(false)} title="Compartilhar bio" className="bio-share-dialog">
        <h2>Compartilhar</h2>
        <p>Aponte a câmera para o QR Code ou copie o link.</p>
        <div className="bio-qr-wrap">
          {qrDataUrl && <Image src={qrDataUrl} alt="QR Code para a página de links da Salamanca" width={200} height={200} unoptimized />}
          <span className="bio-qr-logo" aria-hidden="true">
            <Image src="/images/salamanca-logo.webp" alt="" width={42} height={42} loading="eager" />
          </span>
        </div>
        <div className="bio-share-actions">
          <button type="button" className="button button-red" onClick={copyLink}>
            {copied ? "Link copiado!" : "Copiar link"} <ArrowIcon />
          </button>
        </div>
      </Dialog>
      <OrganicDivider className="bio-divider" />
    </section>
  );
}
