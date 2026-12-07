import type { SVGProps } from "react";
type Props = SVGProps<SVGSVGElement>;
export function ArrowIcon(props: Props) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}><path d="M4 12h15M12 5l7 7-7 7" /></svg>; }
export function BagIcon(props: Props) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>; }
export function CartIcon(props: Props) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><circle cx="9" cy="20" r="1.5" fill="currentColor"/><circle cx="17" cy="20" r="1.5" fill="currentColor"/><path d="M3 4h2.5l2.2 10.5a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6.2"/></svg>; }
export function CloseIcon(props: Props) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}><path d="m6 6 12 12M6 18 18 6"/></svg>; }
export function PlusIcon(props: Props) { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true" {...props}><path d="M5 12h14M12 5v14"/></svg>; }
export function FlameIcon({ className = "", ...props }: Props) { return <svg viewBox="0 0 64 80" fill="none" aria-hidden="true" {...props} className={`flame-icon ${className}`.trim()}><path className="flame-outer" d="M34 3c9 24-12 24-4 39 7-3 10-9 12-17 24 21 18 50-12 51C2 74-6 43 18 23c-2 14 4 17 7 13C20 22 30 17 34 3Z" fill="currentColor"/><path className="flame-core" d="M29 48c-13 13-8 22 1 23 14 0 17-11 7-21 0 9-7 13-8-2Z" fill="var(--color-yellow)"/></svg>; }
export function SmileIcon(props: Props) { return <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" aria-hidden="true" {...props}><ellipse cx="50" cy="50" rx="45" ry="43"/><path d="M28 58c6 24 36 23 46-2"/><path d="m34 30-2 12m33-14-2 12"/></svg>; }
export function StarIcon(props: Props) { return <svg viewBox="0 0 80 80" fill="currentColor" aria-hidden="true" data-scroll-star {...props}><path d="m40 0 9 24 24-13-13 25 20 4-24 11 14 24-25-14-5 19-10-23L7 71l14-24L0 40l24-10L10 8l23 13Z"/></svg>; }

export function IngredientDrawing({ kind, ...props }: Props & { kind: string }) {
  return <svg viewBox="0 0 340 130" fill="none" aria-hidden="true" {...props}>
    {kind === "bun" && <>
      <path d="M26 98C28 6 312 6 314 98c0 12-42 20-144 20S26 110 26 98Z" fill="#e59a3c" stroke="#7c3818" strokeWidth="4.5"/>
      <path d="M35 88c2-64 268-64 270 0-58 14-212 14-270 0Z" fill="#f3b659"/>
      <path d="M62 56c35-26 95-36 150-30" stroke="#ffd88d" strokeWidth="7" strokeLinecap="round" opacity=".75"/>
      <path d="M31 99c58 13 220 13 278 0" stroke="#b96825" strokeWidth="6" strokeLinecap="round"/>
      <ellipse cx="92" cy="48" rx="7" ry="3.5" transform="rotate(-22 92 48)" fill="#fff3db"/>
      <ellipse cx="136" cy="34" rx="7" ry="3.5" transform="rotate(14 136 34)" fill="#fff3db"/>
      <ellipse cx="182" cy="30" rx="7" ry="3.5" transform="rotate(-12 182 30)" fill="#fff3db"/>
      <ellipse cx="228" cy="39" rx="7" ry="3.5" transform="rotate(20 228 39)" fill="#fff3db"/>
      <ellipse cx="262" cy="57" rx="6.5" ry="3.2" transform="rotate(32 262 57)" fill="#fff3db"/>
      <ellipse cx="116" cy="64" rx="6.5" ry="3.2" transform="rotate(10 116 64)" fill="#fff3db"/>
      <ellipse cx="168" cy="56" rx="7" ry="3.5" transform="rotate(-8 168 56)" fill="#fff3db"/>
      <ellipse cx="218" cy="65" rx="6.5" ry="3.2" transform="rotate(-18 218 65)" fill="#fff3db"/>
    </>}
    {kind === "lettuce" && <>
      <path d="M16 62c-4-28 30-42 56-22 10-32 48-28 68-12 24-26 52-18 64 2 24-22 58-14 64 8 36-16 62 18 46 40-8 16-34 18-50 8-18 24-48 22-64 4-28 20-52 10-62-4-28 20-48 10-60-4-22 18-58 8-62-20Z" fill="#5e8d31" stroke="#2f4d18" strokeWidth="4.5"/>
      <path d="M26 58c6-18 32-24 48-10 14-20 42-18 58-4 20-18 44-12 56 4 20-16 48-10 54 6 24-8 44 10 34 26-14 14-44 6-54-2-18 14-42 12-56-2-22 14-44 8-54-4-20 12-40 6-48-4-16 10-34 2-38-10Z" fill="#84b848"/>
      <path d="M48 64c68 10 176 8 244-2" stroke="#b9dc6f" strokeWidth="5" strokeLinecap="round" opacity=".85"/>
    </>}
    {kind === "tomato" && <>
      <ellipse cx="170" cy="68" rx="142" ry="37" fill="#b81d18" stroke="#6d1212" strokeWidth="4.5"/>
      <ellipse cx="170" cy="61" rx="142" ry="35" fill="#e73525" stroke="#8b1916" strokeWidth="4"/>
      <ellipse cx="170" cy="60" rx="118" ry="24" fill="#c9271c" stroke="#ff8e72" strokeWidth="3.5"/>
      <path d="M74 59c24 3 40 2 52-2m78 0c16 4 36 5 58 1" stroke="#ff6c52" strokeWidth="4" strokeLinecap="round" opacity=".6"/>
      <path d="m82 60 22 3m26-15 8 11m32-13v15m34-13-8 13m36-7-14 8" stroke="#ffe17d" strokeWidth="5" strokeLinecap="round"/>
    </>}
    {kind === "cheese" && <>
      <path d="M26 42 198 20l116 44-68 18-32 34-60-28-64 16-24-22Z" fill="#e59d1a" stroke="#9e620d" strokeWidth="4"/>
      <path d="M28 38 196 18l114 42-66 16-30 32-58-26-64 14-24-20Z" fill="#ffcf48"/>
      <path d="M58 46c44-8 92-12 144-10m-14 36 56-12" stroke="#ffe98f" strokeWidth="5" strokeLinecap="round"/>
    </>}
    {kind === "meat" && <>
      <path d="M24 54c0-20 65-34 146-34s146 14 146 34v28c0 22-65 36-146 36S24 104 24 82V54Z" fill="#52241b" stroke="#2b120e" strokeWidth="4.5"/>
      <ellipse cx="170" cy="52" rx="145" ry="29" fill="#81402d" stroke="#3c1b14" strokeWidth="4"/>
      <path d="M68 42l24 18m34-26 28 24m30-24 28 24m28-18 22 16" stroke="#3c1b14" strokeWidth="6" strokeLinecap="round" opacity=".55"/>
      <path d="M56 64c42 12 104 16 168 10" stroke="#b96d49" strokeWidth="4.5" strokeLinecap="round" opacity=".75"/>
    </>}
    {kind === "sauce" && <>
      <path d="M32 62c0-10 62-18 138-18s138 8 138 18v26c0 18-62 28-138 28S32 106 32 88V62Z" fill="#d98b2b" stroke="#7c3818" strokeWidth="4.5"/>
      <ellipse cx="170" cy="60" rx="136" ry="18" fill="#f0af50"/>
      <path d="M54 58c24-22 46 22 70 0s46 22 70 0 46 22 70 0 28 12 36 0" stroke="#ffcf48" strokeWidth="13" strokeLinecap="round"/>
      <path d="M58 55c22-18 44 18 66 0s44 18 66 0 44 18 66 0" stroke="#fff3db" strokeWidth="3.5" strokeLinecap="round" opacity=".85"/>
    </>}
  </svg>;
}
