import type { GalleryImage } from "@/lib/types";
import { asset } from "@/lib/asset";

export const gallery: GalleryImage[] = [
  { src: asset("/images/oscar.jpg"), alt: "Oscar residential building, Bakıxanov", project: "oscar" },
  { src: asset("/images/oscar2.jpg"), alt: "Oscar facade at street level", project: "oscar" },
  { src: asset("/images/oscar3.jpg"), alt: "Oscar courtyard and play area", project: "oscar" },
  { src: asset("/images/building.jpg"), alt: "Oscar building elevation", project: "oscar" },
  { src: asset("/images/central.jpg"), alt: "Central Towers, Yasamal", project: "central-towers" },
  {
    src: asset("/images/central2.jpg"),
    alt: "Central Towers landscaped courtyard",
    project: "central-towers",
    caption: "Central Towers · Landscaped courtyard",
  },
  { src: asset("/images/ahmadli.jpg"), alt: "Ahmadli Park residential complex, Khatai", project: "ahmadli-park" },
  { src: asset("/images/teras.jpg"), alt: "Teras Park residential tower, Bakıxanov", project: "teras-park" },
];
