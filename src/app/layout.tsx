import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Bricolage_Grotesque } from "next/font/google";
import { brand } from "@/config/brand";
import { CartProvider } from "@/providers/cart-provider";
import { TransitionProvider } from "@/providers/transition-provider";
import { SmoothScrollProvider, AnimatedPreloader } from "@/components/motion-system";
import { AdaptiveNavbar } from "@/components/navigation";
import { AnimatedFooter } from "@/components/footer";
import { CartDrawer } from "@/components/cart-drawer";
import { CookieBanner } from "@/components/cookie-banner";
import { CustomCursor } from "@/components/custom-cursor";
import ThemeColor from "@/components/theme-color";
import "./globals.css";
const display = localFont({ src: "../fonts/chango-latin-400-normal.woff2", variable: "--font-display", display: "swap", weight: "400" });
const sans = Bricolage_Grotesque({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-body", display: "swap" });
const fallbackSiteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000";
export const metadata: Metadata = {
  metadataBase: new URL(brand.siteUrl ?? fallbackSiteUrl),
  title: { default: `${brand.name} — Burgers & boas mordidas`, template: `%s | ${brand.name}` },
  description: brand.description,
  applicationName: brand.name,
  robots: brand.siteUrl ? { index: true, follow: true } : { index: false, follow: false },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#e73525" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const schema = brand.siteUrl && brand.address ? { "@context": "https://schema.org", "@type": "Restaurant", name: brand.name, url: brand.siteUrl, servesCuisine: "Hambúrgueres", menu: `${brand.siteUrl}/cardapio`, address: { "@type": "PostalAddress", streetAddress: brand.address, ...(brand.city ? { addressLocality: brand.city } : {}) }, ...(brand.whatsapp ? { telephone: `+${brand.whatsapp}` } : {}) } : null;
  return <html lang="pt-BR" data-scroll-behavior="smooth" data-motion="full" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning><body><script dangerouslySetInnerHTML={{ __html: `(function(){try{var p=localStorage.getItem("brasa:motion");document.documentElement.dataset.motion=p==="reduce"?"reduce":"full";}catch(e){document.documentElement.dataset.motion="full";}})();` }}/><ThemeColor/><CustomCursor/><CartProvider><TransitionProvider><SmoothScrollProvider><AdaptiveNavbar/><main id="main" tabIndex={-1}>{children}</main><AnimatedFooter/></SmoothScrollProvider><CartDrawer/><CookieBanner/><AnimatedPreloader/></TransitionProvider></CartProvider>{schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}/>}</body></html>;
}
