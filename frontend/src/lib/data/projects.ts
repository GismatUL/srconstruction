import type { Project, ProjectStatus } from "@/lib/types";
import { asset } from "@/lib/asset";

export const projects: Project[] = [
  {
    slug: "oscar",
    name: "Oscar",
    district: "Bakıxanov, Baku",
    summary: "A nine-storey residential address on Oskar Əfəndiyev Street.",
    status: "completed",
    cardImage: asset("/images/oscar.jpg"),
    heroImage: asset("/images/oscar2.jpg"),
    overviewTitle: "A closer look at Oscar.",
    stats: [
      { value: "9", label: "Storeys" },
      { value: "64", label: "Apartments" },
    ],
    features: [
      { image: asset("/images/oscar.jpg"), title: "Architecture", text: "Monolithic reinforced concrete structure." },
      {
        image: asset("/images/oscar3.jpg"),
        title: "Courtyard and play area",
        text: "An outdoor play area sits alongside the residence.",
      },
    ],
    location: {
      title: "On Oskar Əfəndiyev Street.",
      detail: "Bakıxanov, Baku · near Police Station No. 13",
      mapsQuery: "Oskar Əfəndiyev Street, Bakıxanov, Baku",
    },
    consultationTitle: "Have a question about Oscar?",
    explorer: true,
    tourId: "oscar-a38",
    tourApartment: "A38",
  },
  {
    slug: "central-towers",
    name: "Central Towers",
    district: "Yasamal, Baku",
    summary: "Three residential towers next to Central Park and Nizami metro.",
    status: "completed",
    cardImage: asset("/images/central.jpg"),
    heroImage: asset("/images/central.jpg"),
    overviewTitle: "Central Towers at a glance.",
    stats: [
      { value: "16", label: "Storeys" },
      { value: "3", label: "Towers" },
    ],
    features: [
      { image: asset("/images/central.jpg"), title: "Architecture", text: "See the residential architecture in context." },
      {
        image: asset("/images/central2.jpg"),
        title: "Neighborhood",
        text: "Ask the sales team about access, parking and nearby services.",
      },
    ],
    consultationTitle: "Have a question about Central Towers?",
    explorer: true,
  },
  {
    slug: "ahmadli-park",
    name: "Ahmadli Park",
    district: "Khatai, Baku",
    summary: "A three-block residential complex near Əhmədli metro.",
    status: "completed",
    cardImage: asset("/images/ahmadli.jpg"),
    heroImage: asset("/images/ahmadli.jpg"),
    overviewTitle: "Ahmadli Park at a glance.",
    stats: [
      { value: "14", label: "Storeys" },
      { value: "3", label: "Blocks" },
    ],
    features: [
      { image: asset("/images/ahmadli.jpg"), title: "Architecture", text: "See the residential architecture in context." },
      {
        image: asset("/images/ahmadli.jpg"),
        title: "Neighborhood",
        text: "Ask the sales team about access, parking and nearby services.",
      },
    ],
    consultationTitle: "Have a question about Ahmadli Park?",
    explorer: true,
  },
  {
    slug: "teras-park",
    name: "Teras Park",
    district: "Bakıxanov, Baku",
    summary: "A residential tower near Aygün Mall and School No. 252.",
    status: "completed",
    cardImage: asset("/images/teras.jpg"),
    heroImage: asset("/images/teras.jpg"),
    overviewTitle: "Teras Park at a glance.",
    stats: [
      { value: "23", label: "Storeys" },
      { value: "Bakıxanov", label: "District" },
    ],
    features: [
      { image: asset("/images/teras.jpg"), title: "Architecture", text: "See the residential architecture in context." },
      {
        image: asset("/images/teras.jpg"),
        title: "Neighborhood",
        text: "Ask the sales team about access, parking and nearby services.",
      },
    ],
    consultationTitle: "Have a question about Teras Park?",
    explorer: true,
  },
];

export const statusLabels: Record<ProjectStatus, string> = {
  completed: "Completed",
  "under-construction": "Under construction",
  upcoming: "Upcoming",
};

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export const featuredProjectSlugs = ["oscar", "central-towers"];
