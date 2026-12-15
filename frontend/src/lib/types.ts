export type ProjectStatus = "completed" | "under-construction" | "upcoming";

export interface Stat {
  value: string;
  label: string;
}

export interface Feature {
  image: string;
  title: string;
  text: string;
}

export interface Project {
  slug: string;
  name: string;
  district: string;
  summary: string;
  status: ProjectStatus;
  cardImage: string;
  heroImage: string;
  overviewTitle: string;
  stats: Stat[];
  features: Feature[];
  location?: { title: string; detail: string; mapsQuery: string };
  consultationTitle: string;
  /** Has the facade → floor → apartment explorer. */
  explorer?: boolean;
  /** Id of an illustrative 360° tour in lib/data/tour.ts. */
  tourId?: string;
  /** Default apartment the tour opens (for the Apartment page / badges). */
  tourApartment?: string;
}

export type Availability = "available" | "reserved" | "sold";

export interface Apartment {
  /** Stable unit id, e.g. "A38". */
  id: string;
  floor: number;
  block: string;
  area: number;
  rooms: number;
  availability: Availability;
  plan: string;
  /** SVG points of the unit on its floor-plan image (FLOOR_PLAN coordinate space). */
  planPolygon?: string;
  /** Id of an illustrative 360° tour for this unit, if one exists. */
  tourId?: string;
}

export interface Floor {
  number: number;
  plan: string;
  /** SVG points in the 760×617 elevation drawing space. */
  facadePolygon: string;
}

export interface JournalSection {
  heading: string;
  body: string;
}

export type JournalCategory = "buying-guides" | "project-stories" | "construction";

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: JournalCategory;
  date: string; // ISO
  image: string;
  sections: JournalSection[];
}

export interface GalleryImage {
  src: string;
  alt: string;
  project: string; // project slug
  caption?: string;
}
