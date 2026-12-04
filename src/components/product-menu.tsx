"use client";
import { useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { useMotionEnabled } from "./motion-preference";
import { products, categories, extras, money, type Product } from "@/data/products";
import { useCart } from "@/providers/cart-provider";
import { Dialog } from "./dialog";
import { ArrowIcon, PlusIcon } from "./icons";

export function ProductCard({ product, onSelect }: { product: Product; onSelect: (product: Product) => void }) {
  const reduce = !useMotionEnabled();
  return <article className={`product-card tone-${product.tone}`}>
    <div className="product-top">
      <span className="product-tag">{product.tag || product.category}</span>
      <motion.button tabIndex={0} whileTap={reduce ? undefined : { scale: 0.88, rotate: -8 }} className="add-button" aria-label={`Adicionar ${product.name}`} onClick={() => onSelect(product)}><PlusIcon /></motion.button>
    </div>
    <button className="product-picture" onClick={() => onSelect(product)} aria-label={`Ver detalhes de ${product.name}`}><Image src={product.image} alt={product.name} width={680} height={550} loading="eager" sizes="(max-width: 650px) 90vw, (max-width: 1000px) 45vw, 30vw"/></button>
    <div className="product-bottom">
      <div className="product-head"><h3>{product.name}</h3><strong>{money(product.price)}</strong></div>
      <p>{product.description}</p>
    </div>
  </article>;
}
export function ProductDetails({ product, onClose }: { product: Product | null; onClose: () => void }) {
  return <Dialog open={!!product} onClose={onClose} title="Detalhes do produto" className="product-dialog">{product && <ProductForm key={product.id} product={product} onClose={onClose}/>}</Dialog>;
}
function ProductForm({ product, onClose }: { product: Product; onClose: () => void }) {
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const { add } = useCart();
  const total = (product.price + extras.filter((extra) => selected.includes(extra.id)).reduce((sum, extra) => sum + extra.price, 0)) * quantity;
  return <form onSubmit={(e) => { e.preventDefault(); add(product.id, quantity, selected, note); onClose(); }}>
    <div className={`detail-image tone-${product.tone}`}><Image src={product.image} alt={product.name} width={600} height={450} sizes="(max-width: 640px) 90vw, 540px" /></div><div className="detail-content"><span className="eyebrow">{product.category}</span><h2>{product.name}</h2><p>{product.description}</p><div className="ingredients-list">{product.ingredients.map((ingredient) => <span key={ingredient}>{ingredient}</span>)}</div><p className="allergens">{product.allergens} Se você tem alguma restrição alimentar, confirme com a equipe antes de pedir. Imagem ilustrativa.</p>
    {product.extras && <fieldset className="extra-list"><legend>Do seu jeito <small>Adicionais opcionais</small></legend>{extras.map((extra) => <label key={extra.id}><input id={`extra-${extra.id}`} name="extras" type="checkbox" checked={selected.includes(extra.id)} onChange={(e) => setSelected((current) => e.target.checked ? [...current, extra.id] : current.filter((id) => id !== extra.id))}/><span>{extra.name}</span><b>+ {money(extra.price)}</b></label>)}</fieldset>}
    <label className="field">Algum detalhe?<textarea id="product-note" name="note" placeholder="Sem cebola, molho à parte..." maxLength={240} value={note} onChange={(e) => setNote(e.target.value)}/><small>{note.length}/240 caracteres</small></label>
    <div className="detail-actions"><Quantity value={quantity} onChange={setQuantity} label={product.name}/><button type="submit" className="button button-dark">Adicionar · {money(total)}<PlusIcon /></button></div></div>
  </form>;
}
export function Quantity({ value, onChange, label, allowZero = false }: { value: number; onChange: (value: number) => void; label: string; allowZero?: boolean }) {
  return <div className="quantity"><button type="button" onClick={() => onChange(value - 1)} disabled={!allowZero && value <= 1} aria-label={`Diminuir quantidade de ${label}`}>−</button><output aria-label={`Quantidade de ${label}`}>{value}</output><button type="button" onClick={() => onChange(value + 1)} disabled={value >= 20} aria-label={`Aumentar quantidade de ${label}`}>+</button></div>;
}
export function FeaturedProducts() {
  const [selected, setSelected] = useState<Product | null>(null);
  return <><div className="featured-products">{products.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} onSelect={setSelected}/>)}</div><ProductDetails product={selected} onClose={() => setSelected(null)}/></>;
}
export function MenuCatalog() {
  const [category, setCategory] = useState("Todos");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Product | null>(null);
  const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const filtered = products.filter((product) => (category === "Todos" || product.category === category) && normalize(`${product.name} ${product.description}`).includes(normalize(search)));
  return <section className="catalog section-padding" id="escolher" data-nav-tone="dark" data-theme-color="#fff3db"><div className="catalog-tools"><div className="category-filters" role="group" aria-label="Categorias do cardápio">{["Todos", ...categories].map((item) => <button key={item} aria-pressed={category === item} className={category === item ? "active" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="search-field"><span className="sr-only">Buscar no cardápio</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg><input id="menu-search" name="search" type="search" placeholder="Qual é a sua vontade?" value={search} onChange={(e) => setSearch(e.target.value)}/></label></div><div className="catalog-meta"><span role="status">{filtered.length} {filtered.length === 1 ? "opção" : "opções"}</span></div>{filtered.length > 0 ? <div className="catalog-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} onSelect={setSelected}/>)}</div> : <div className="empty-search"><h2>Essa ainda não<br/>saiu da chapa.</h2><p>Experimente outro nome ou uma categoria diferente.</p><button className="button button-dark" onClick={() => { setSearch(""); setCategory("Todos"); }}>Ver todas as opções <ArrowIcon/></button></div>}<p className="menu-footnote">Imagens ilustrativas. Consulte os ingredientes de cada produto e fale com a equipe sobre restrições alimentares.</p><ProductDetails product={selected} onClose={() => setSelected(null)}/></section>;
}
