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
  whatsapp: phone.success ? phone.data : "554195676438",
  email: email.success ? email.data : undefined,
  address: process.env.NEXT_PUBLIC_ADDRESS?.trim() || "Av. José Gulin, 105",
  city: process.env.NEXT_PUBLIC_CITY?.trim() || "Curitiba, PR · 82600-360",
  hours: formattedHours,
  instagram: instagram.success ? instagram.data : "https://www.instagram.com/salamanca.burger/",
  facebook: "https://www.facebook.com/salamanca.cadore/",
  ordersEnabled: process.env.NEXT_PUBLIC_ORDERS_ENABLED === "true" && phone.success,
  units: [
    {
      id: "pinhais",
      name: "SALAMANCA PINHAIS",
      title: "Salamanca Pinhais",
      region: "Pinhais · PR",
      sub: "Pedir no iFood · Centro, Pinhais",
      hours: "Ter a Dom · 18h às 23h30",
      services: "Salão · Retirada · Delivery",
      description: "Chapa quente no centro de Pinhais com retirada rápida no balcão e entrega via iFood.",
      ifoodUrl: "https://www.ifood.com.br/delivery/pinhais-pr/salamanca-pinhais-centro/df4fab48-98e8-4f6b-92c3-aa15be38f8d8",
    },
    {
      id: "batel",
      name: "SALAMANCA BATEL",
      title: "Salamanca Batel",
      region: "Batel · Curitiba",
      sub: "Pedir no iFood · Batel, Curitiba",
      hours: "Seg a Dom · 18h às 23h45",
      services: "Salão · Retirada · Delivery",
      description: "Nossa casa no Batel com smash servido na hora, batata crocante e entrega ágil na região.",
      ifoodUrl: "https://www.ifood.com.br/delivery/curitiba-pr/salamanca-batel-centro/da36f5e5-8b51-45aa-af3d-59a7c8bdeb4e",
    },
    {
      id: "cadore",
      name: "SALAMANCA CA'DORE",
      title: "Salamanca Ca'dore",
      region: "Av. José Gulin, 105 · Bacacheri",
      sub: "Pedir no iFood · Av. José Gulin, 105",
      hours: "Ter a Dom · 18h às 23h",
      services: "Balcão · Vila Gastronômica · Delivery",
      description: "Na vila gastronômica Ca'dore (Av. José Gulin, 105 — Bacacheri): peça direto no balcão ou pelo iFood.",
      ifoodUrl: "https://www.ifood.com.br/delivery/curitiba-pr/hamburgueria-salamanca-cadore-bacacheri/b0795a10-fbe6-46d2-ad98-89e542b35fd7",
    },
  ],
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
