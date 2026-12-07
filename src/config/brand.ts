import { z } from "zod";
const phone = z.string().regex(/^[1-9]\d{9,14}$/).safeParse(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
const site = z.url().safeParse(process.env.NEXT_PUBLIC_SITE_URL);
const email = z.email().safeParse(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
const instagram = z
  .url()
  .refine((url) => {
    try {
      const { hostname } = new URL(url);
      return hostname === "www.instagram.com" || hostname === "instagram.com";
    } catch {
      return false;
    }
  })
  .safeParse(process.env.NEXT_PUBLIC_INSTAGRAM_URL?.trim());
const rawHours = process.env.NEXT_PUBLIC_OPENING_HOURS?.trim();
const formattedHours = rawHours
  ? /^\d{1,2}$/.test(rawHours)
    ? `A partir das ${rawHours}h`
    : rawHours
  : undefined;

export const brand = {
  name: process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "Salamanca",
  description: "Um encontro entre pão, brasa e vontade de dar mais uma mordida. Explore nossos burgers e monte seu pedido.",
  siteUrl: site.success ? site.data : undefined,
  whatsapp: phone.success ? phone.data : undefined,
  email: email.success ? email.data : undefined,
  address: process.env.NEXT_PUBLIC_ADDRESS?.trim() || undefined,
  city: process.env.NEXT_PUBLIC_CITY?.trim() || undefined,
  hours: formattedHours,
  instagram: instagram.success ? instagram.data : undefined,
  ordersEnabled: process.env.NEXT_PUBLIC_ORDERS_ENABLED === "true" && phone.success,
};
export const navigation = [
  { href: "/", label: "Início" },
  { href: "/cardapio", label: "Cardápio" },
  { href: "/ingredientes", label: "Por dentro" },
  { href: "/sobre", label: "Nosso jeito" },
  { href: "/unidades", label: "Unidades" },
  { href: "/contato", label: "Chega mais" },
  { href: "/bio", label: "Bio" },
];
export const motionTokens = { quick: 0.2, reveal: 0.75, route: 0.55, ease: "power3.out", stagger: 0.035 };
