import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
export default function sitemap(): MetadataRoute.Sitemap { return brand.siteUrl ? ["", "/cardapio", "/ingredientes", "/sobre", "/unidades", "/contato", "/bio", "/privacidade", "/termos", "/cookies"].map((path) => ({ url: `${brand.siteUrl}${path}`, changeFrequency: "weekly", priority: path === "" ? 1 : path === "/cardapio" ? .9 : .6 })) : []; }
