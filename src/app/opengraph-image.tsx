import { ImageResponse } from "next/og";
import { brand } from "@/config/brand";
export const alt = "Burgers e boas mordidas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() { return new ImageResponse(<div style={{ width: "100%", height: "100%", background: "#e73525", color: "#ffdc74", padding: 65, display: "flex", flexDirection: "column", justifyContent: "space-between" }}><div style={{ fontSize: 30, display: "flex", letterSpacing: 5 }}>BURGERS & BOAS MORDIDAS</div><div style={{ fontSize: 180, fontWeight: 900, display: "flex", letterSpacing: -12 }}>{brand.name}</div><div style={{ display: "flex", fontSize: 48, color: "#fff3db" }}>Bateu a fome? Pode vir com vontade.</div></div>, size); }
