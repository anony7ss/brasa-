"use client";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { cartSchema, cartTotal, type CartLine } from "@/lib/order";
import { extras, productById } from "@/data/products";
type CartContextValue = { items: CartLine[]; total: number; count: number; open: boolean; setOpen: (open: boolean) => void; add: (id: string, quantity: number, extras?: string[], note?: string) => void; quantity: (key: string, amount: number) => void; remove: (key: string) => void; clear: () => void; notice: string; storageIssue: boolean };
const CartContext = createContext<CartContextValue | null>(null);
function createLineKey() {
  if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [storageIssue, setStorageIssue] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
    try {
      const parsed = cartSchema.safeParse(JSON.parse(localStorage.getItem("brasa:cart") || "null"));
      if (parsed.success) setItems(parsed.data.items.filter((line) => productById(line.productId)).map((line) => ({ ...line, extras: [...new Set(line.extras)].filter((id) => extras.some((extra) => extra.id === id)) })));
    } catch { setStorageIssue(true); }
    setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem("brasa:cart", JSON.stringify({ version: 1, items })); } catch { queueMicrotask(() => setStorageIssue(true)); }
  }, [items, ready]);
  useEffect(() => { if (!notice) return; const timer = setTimeout(() => setNotice(""), 2600); return () => clearTimeout(timer); }, [notice]);
  const add = useCallback((id: string, amount: number, selected: string[] = [], note = "") => {
    const product = productById(id);
    if (!product) return;
    const checkedExtras = product.extras ? [...new Set(selected)].filter((id) => extras.some((e) => e.id === id)).sort() : [];
    const cleanNote = note.trim().slice(0, 240);
    setItems((current) => {
      const existing = current.find((line) => line.productId === id && line.note === cleanNote && line.extras.join() === checkedExtras.join());
      if (existing) return current.map((line) => line.key === existing.key ? { ...line, quantity: Math.min(20, line.quantity + Math.max(1, amount)) } : line);
      if (current.length >= 50) return current;
      return [...current, { key: createLineKey(), productId: id, quantity: Math.min(20, Math.max(1, amount)), extras: checkedExtras, note: cleanNote }];
    });
    setNotice(`${product.name} adicionado ao pedido.`);
  }, []);
  const quantity = (key: string, amount: number) => setItems((current) => amount < 1 ? current.filter((line) => line.key !== key) : current.map((line) => line.key === key ? { ...line, quantity: Math.min(20, amount) } : line));
  return <CartContext value={{ items, total: cartTotal(items), count: items.reduce((sum, item) => sum + item.quantity, 0), open, setOpen, add, quantity, remove: (key) => setItems((current) => current.filter((line) => line.key !== key)), clear: () => setItems([]), notice, storageIssue }}>{children}<div className={`toast ${notice ? "is-visible" : ""}`} role="status" aria-live="polite">{notice}</div></CartContext>;
}
export function useCart() { const value = useContext(CartContext); if (!value) throw new Error("CartProvider required"); return value; }
