import type { Metadata } from "next";
import { brand } from "@/config/brand";
export function pageMetadata(title: string, description: string, path: string): Metadata {
  return { title, description, ...(brand.siteUrl ? { alternates: { canonical: path } } : {}), openGraph: { title: `${title} | ${brand.name}`, description, type: "website", locale: "pt_BR", ...(brand.siteUrl ? { url: path } : {}), images: [{ url: "/opengraph-image", width: 1200, height: 630 }] } };
}
