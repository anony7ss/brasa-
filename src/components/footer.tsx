import { brand, navigation } from "@/config/brand";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon, FlameIcon } from "./icons";
function formatPhone(raw: string) {
  if (/^55\d{10,11}$/.test(raw)) {
    const ddd = raw.slice(2, 4);
    const num = raw.slice(4);
    return `(${ddd}) ${num.slice(0, -4)}-${num.slice(-4)}`;
  }
  if (/^\d{10,11}$/.test(raw)) {
    const ddd = raw.slice(0, 2);
    const num = raw.slice(2);
    return `(${ddd}) ${num.slice(0, -4)}-${num.slice(-4)}`;
  }
  return `+${raw}`;
}
export function AnimatedFooter() {
  const hasInfo = Boolean(brand.address || brand.city || brand.hours || brand.email || brand.whatsapp);
  return <footer className="footer" data-nav-tone="light" data-theme-color="#471c24"><div className="footer-top"><TransitionLink href="/cardapio" className="footer-order">Bora de {brand.name}? <ArrowIcon /></TransitionLink></div><nav className="footer-nav" aria-label="Navegação do rodapé">{navigation.slice(1).map((item) => <TransitionLink href={item.href} key={item.href}>{item.label}</TransitionLink>)}{brand.instagram && <a href={brand.instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a>}{brand.facebook && <a href={brand.facebook} target="_blank" rel="noopener noreferrer">Facebook ↗</a>}</nav><div className="footer-wordmark" aria-label={brand.name}>{brand.name.split("").map((letter, i) => <span key={i} aria-hidden="true" style={{ transitionDelay: `${i * 30}ms` }}>{letter}</span>)}<FlameIcon /></div>{hasInfo && <div className="footer-info-grid">{(brand.address || brand.city) && <div className="footer-info-card"><span>ENDEREÇO</span><p>{[brand.address, brand.city].filter(Boolean).join(" · ")}</p></div>}{brand.hours && <div className="footer-info-card"><span>HORÁRIO</span><p>{brand.hours}</p></div>}{brand.whatsapp && <div className="footer-info-card"><span>WHATSAPP</span><p><a href={`https://wa.me/${brand.whatsapp}`} target="_blank" rel="noopener noreferrer">{formatPhone(brand.whatsapp)}</a></p></div>}{brand.email && <div className="footer-info-card"><span>E-MAIL</span><p><a href={`mailto:${brand.email}`}>{brand.email}</a></p></div>}</div>}<div className="footer-bottom"><span>© {new Date().getFullYear()} {brand.name}.</span><div><TransitionLink href="/privacidade">Privacidade</TransitionLink><TransitionLink href="/termos">Termos de uso</TransitionLink><TransitionLink href="/cookies">Cookies</TransitionLink></div></div></footer>;
}
