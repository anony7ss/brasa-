"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { extras, money, productById } from "@/data/products";
import { unitPrice } from "@/lib/order";
import { useCart } from "@/providers/cart-provider";
import { TransitionLink } from "@/providers/transition-provider";
import { ArrowIcon, CartIcon } from "./icons";
import { Dialog } from "./dialog";
import { Quantity } from "./product-menu";
export function CartDrawer() {
  const cart = useCart();
  const pathname = usePathname();
  const [tone, setTone] = useState<"light" | "dark">("light");

  useEffect(() => {
    let frame = 0;
    const updateTone = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.innerHeight - 60;
        const regions = Array.from(document.querySelectorAll<HTMLElement>("[data-nav-tone]"));
        const current = regions.find((section) => {
          const box = section.getBoundingClientRect();
          return box.top <= y && box.bottom > y;
        });
        setTone(current?.dataset.navTone === "light" ? "light" : "dark");
      });
    };
    updateTone();
    window.addEventListener("scroll", updateTone, { passive: true });
    window.addEventListener("resize", updateTone, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateTone);
      window.removeEventListener("resize", updateTone);
    };
  }, [pathname]);
  if (pathname === "/bio") return null;
  return <>
    <button className={`floating-cart floating-cart-${tone}`} onClick={() => cart.setOpen(!cart.open)} aria-label={`Abrir carrinho, ${cart.count} itens, ${money(cart.total)}`}>
      <CartIcon/>
      <span className="floating-cart-badge">{cart.count}</span>
    </button>
    <Dialog open={cart.open} onClose={() => cart.setOpen(false)} title="Seu pedido" className="cart-drawer">
      <div className="cart-header">
        <div className="cart-top-bar">
          <span>SEU CARRINHO {cart.count}</span>
          <strong>TOTAL: {money(cart.total)}</strong>
        </div>
        <h2>{cart.items.length ? "SEU PEDIDO ESTÁ PRONTO PRA CHAPA." : "BATEU A FOME? ADICIONE ITENS PARA COMEÇAR."}</h2>
      </div>
      {!cart.items.length ? (
        <>
          <div className="cart-items-box cart-empty-box">
            <span>NENHUM ITEM AINDA</span>
          </div>
          <TransitionLink href="/cardapio" className="button button-yellow cart-cta" onClick={() => cart.setOpen(false)}>ESCOLHER BURGER <ArrowIcon/></TransitionLink>
        </>
      ) : <>
        <div className="cart-items-box">
          <ul className="cart-lines">{cart.items.map((line) => { const product = productById(line.productId)!; return <li key={line.key}><div className="cart-line-image"><Image src={product.image} width={100} height={90} loading="eager" alt=""/></div><div className="cart-line-content"><h3>{product.name}</h3><p>{extras.filter((extra) => line.extras.includes(extra.id)).map((extra) => extra.name).join(" + ")}</p>{line.note && <p className="line-note">{line.note}</p>}<div className="cart-line-actions"><Quantity value={line.quantity} onChange={(amount) => cart.quantity(line.key, amount)} label={product.name} allowZero/><span>{money(unitPrice(line) * line.quantity)}</span><button className="remove-line" aria-label={`Remover ${product.name}`} onClick={() => cart.remove(line.key)}>Remover</button></div></div></li>; })}</ul>
        </div>
        <TransitionLink href="/checkout" className="button button-yellow cart-cta" onClick={() => cart.setOpen(false)}>FINALIZAR PEDIDO <ArrowIcon/></TransitionLink>
      </>}
    </Dialog>
  </>;
}
