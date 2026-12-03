import { Hero, FlavorStrip, EditorialGallery, ProductSection, DeliverySection, FinalCTA } from "@/components/sections";
import { IngredientStory } from "@/components/motion-system";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Burgers & boas mordidas", "Bateu a fome? Explore burgers, acompanhamentos e combinações para a sua próxima boa mordida.", "/");
export default function Home() { return <><Hero/><FlavorStrip/><EditorialGallery/><IngredientStory/><ProductSection/><DeliverySection/><FinalCTA/></>; }
