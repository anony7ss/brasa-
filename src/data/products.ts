export type Category = "Burgers" | "Combos" | "Acompanhamentos" | "Bebidas" | "Molhos";
export type Product = {
  id: string; name: string; category: Category; price: number; description: string;
  ingredients: string[]; allergens: string; image: string; tone: "yellow" | "red" | "cream" | "wine";
  tag?: string; extras?: boolean;
};
export const categories: Category[] = ["Burgers", "Combos", "Acompanhamentos", "Bebidas", "Molhos"];
export const extras = [
  { id: "cheddar", name: "Mais cheddar", price: 400 },
  { id: "bacon", name: "Bacon crocante", price: 600 },
  { id: "carne", name: "Mais um smash", price: 900 },
] as const;
export const products: Product[] = [
  { id: "original", name: "O Original", category: "Burgers", price: 2990, description: "Carne, queijo derretido e molho da casa. A combinação que dispensa apresentação.", ingredients: ["Pão com gergelim", "Burger bovino", "Cheddar", "Picles", "Molho da casa"], allergens: "Contém glúten, leite, ovos e gergelim.", image: "/images/original-cutout.webp", tone: "yellow", tag: "O clássico da casa", extras: true },
  { id: "crocante", name: "Crocante", category: "Burgers", price: 3290, description: "Frango empanado, salada e uma camada generosa de cremosidade.", ingredients: ["Pão com gergelim", "Frango empanado", "Queijo", "Alface", "Tomate", "Molho da casa"], allergens: "Contém glúten, leite, ovos e gergelim.", image: "/images/crocante-cutout.webp", tone: "red", tag: "Crocância em cada mordida", extras: true },
  { id: "duplo", name: "Em Dobro", category: "Burgers", price: 3990, description: "Dois burgers, cheddar e bacon. Para aquela fome que chegou chegando.", ingredients: ["Pão com gergelim", "Dois burgers bovinos", "Cheddar", "Bacon", "Molho da casa"], allergens: "Contém glúten, leite, ovos e gergelim.", image: "/images/duplo.webp", tone: "cream", tag: "Fome grande", extras: true },
  { id: "combo", name: "Dupla Perfeita", category: "Combos", price: 4290, description: "O Original com batata frita e refrigerante em lata. Um encontro completo.", ingredients: ["O Original", "Batata frita 150 g", "Refrigerante cola 350 ml"], allergens: "Contém glúten, leite, ovos e gergelim.", image: "/images/combo.webp", tone: "wine" },
  { id: "batata", name: "Só Mais Uma", category: "Acompanhamentos", price: 1690, description: "Batatas fritas douradas com sal e páprica. Porção de 200 g para beliscar.", ingredients: ["Batata", "Sal", "Páprica"], allergens: "Pode conter traços de glúten por compartilhamento de utensílios.", image: "/images/fries-cutout.webp", tone: "yellow" },
  { id: "cola", name: "Bem Gelada", category: "Bebidas", price: 700, description: "Refrigerante de cola em lata, 350 ml. Escolha tradicional ou zero nas observações.", ingredients: ["Refrigerante de cola 350 ml"], allergens: "Consulte a composição no rótulo do fabricante.", image: "/images/cola.webp", tone: "red" },
  { id: "molho", name: "Molho da Casa", category: "Molhos", price: 400, description: "Uma porção extra de molho cremoso para acompanhar cada mordida. 40 g.", ingredients: ["Maionese", "Mostarda", "Especiarias"], allergens: "Contém ovos e mostarda.", image: "/images/molho.webp", tone: "cream" },
];
export const money = (cents: number) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
export function productById(id: string) { return products.find((item) => item.id === id); }
