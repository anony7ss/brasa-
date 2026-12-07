import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { BioView } from "@/components/bio-view";

export const metadata: Metadata = {
  title: "Links",
  description: `Links rápidos e unidades da ${brand.name} Smash Burgers.`,
};

export default function BioPage() {
  return <BioView />;
}
