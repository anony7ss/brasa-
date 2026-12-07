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
  name: process.env.NEXT_PUBLIC_BRAND_NAME?.trim() || "BRASA",
  description: "Um encontro entre pão, brasa e vontade de dar mais uma mordida. Explore nossos burgers e monte seu pedido.",
  siteUrl: site.success ? site.data : undefined,
  whatsapp: phone.success ? phone.data : "5551999887766",
  email: email.success ? email.data : "contato@brasaburger.com.br",
  address: process.env.NEXT_PUBLIC_ADDRESS?.trim() || "Rua da Brasa, 420",
  city: process.env.NEXT_PUBLIC_CITY?.trim() || "Porto Alegre, RS · 90010-150",
  hours: formattedHours,
  instagram: instagram.success ? instagram.data : "https://www.instagram.com/brasaburger.poa/",
  facebook: "https://www.facebook.com/brasaburger.poa/",
  ordersEnabled: process.env.NEXT_PUBLIC_ORDERS_ENABLED === "true" && phone.success,
  units: [
    {
      id: "centro",
      name: "BRASA CENTRO HISTÓRICO",
      title: "BRASA Centro Histórico",
      region: "Rua da Brasa, 420 · Centro Histórico",
      sub: "Pedir agora · Rua da Brasa, 420",
      hours: "Ter a Dom · 18h às 23h30",
      services: "Salão · Retirada · Delivery",
      description: "Nossa matriz no Centro Histórico com chapa aberta, balcão rápido e entrega na região.",
      href: "/cardapio",
    },
    {
      id: "moinhos",
      name: "BRASA MOINHOS",
      title: "BRASA Moinhos",
      region: "Rua Padre Chagas, 285 · Moinhos de Vento",
      sub: "Pedir agora · Rua Padre Chagas, 285",
      hours: "Seg a Dom · 18h às 23h45",
      services: "Salão · Retirada · Delivery",
      description: "Smash na hora, batata rústica crocante e mesas na calçada em Moinhos de Vento.",
      href: "/cardapio",
    },
    {
      id: "cidade-baixa",
      name: "BRASA CIDADE BAIXA",
      title: "BRASA Cidade Baixa",
      region: "Rua Lima e Silva, 610 · Cidade Baixa",
      sub: "Pedir agora · Rua Lima e Silva, 610",
      hours: "Ter a Dom · 18h às 00h30",
      services: "Balcão · Retirada · Delivery",
      description: "Horário estendido na Cidade Baixa para matar a fome da madrugada sem frescura.",
      href: "/cardapio",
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
];
export const motionTokens = { quick: 0.2, reveal: 0.75, route: 0.55, ease: "power3.out", stagger: 0.035 };
