/**
 * Apartment explorer data for every project: facade floor outlines → floor plans →
 * apartment outlines, area, rooms and availability.
 *
 * Synced from the current srdevelopment.az site (files in ./live). The shapes are SVG
 * "points" in the coordinate space of their image (facadeSize / planSize).
 * TODO: replace the JSON imports with calls to the sales API for live availability.
 */
import type { Availability } from "@/lib/types";
import { media } from "@/lib/media";
import ahmadli from "./live/ahmadli-park.json";
import central from "./live/central-towers.json";
import oscar from "./live/oscar.json";
import teras from "./live/teras-park.json";

interface RawApartment {
  no: string;
  rooms: number;
  area: number;
  sold: boolean;
  polygon: string;
  plan: string | null;
}
interface RawFloor {
  number: number;
  polygon: string;
  plan: string | null;
  planSize: number[] | null;
  apartments: RawApartment[];
}
interface RawProject {
  slug: string;
  facade: string;
  facadeSize: number[];
  blocks: { id: string; key: string; floors: RawFloor[] }[];
}

export interface ExApartment {
  /** URL id, e.g. "B29" (block letter + apartment number). */
  id: string;
  no: string;
  block: string;
  floor: number;
  rooms: number;
  area: number;
  availability: Availability;
  polygon: string;
  plan: string | null;
  tourId?: string;
}

export interface ExFloor {
  block: string;
  number: number;
  facadePolygon: string;
  plan: string | null;
  planSize: { width: number; height: number };
  apartments: ExApartment[];
}

export interface ExBlock {
  id: string;
  floors: ExFloor[]; // top floor first
}

export interface ProjectExplorer {
  slug: string;
  facade: { src: string; width: number; height: number };
  blocks: ExBlock[];
}

/** Illustrative 360° tours attached to specific units. */
const TOURS: Record<string, string> = { "oscar:A38": "oscar-a38" };

function build(raw: RawProject): ProjectExplorer {
  const seen = new Set<string>();
  return {
    slug: raw.slug,
    facade: { src: media(raw.facade)!, width: raw.facadeSize[0], height: raw.facadeSize[1] },
    blocks: raw.blocks.map((b) => ({
      id: b.id,
      floors: b.floors.map((f) => ({
        block: b.id,
        number: f.number,
        facadePolygon: f.polygon,
        plan: media(f.plan),
        planSize: { width: f.planSize?.[0] ?? 800, height: f.planSize?.[1] ?? 566 },
        apartments: f.apartments
          .filter((a) => a.polygon)
          .map((a) => {
            let id = `${b.id}${a.no}`;
            if (seen.has(id)) id = `${id}-${f.number}`; // a few numbers repeat inside a block
            seen.add(id);
            return {
              id,
              no: a.no,
              block: b.id,
              floor: f.number,
              rooms: a.rooms,
              area: a.area,
              availability: a.sold ? ("sold" as const) : ("available" as const),
              polygon: a.polygon,
              plan: media(a.plan),
              tourId: TOURS[`${raw.slug}:${id}`],
            };
          }),
      })),
    })),
  };
}

const explorers = new Map<string, ProjectExplorer>(
  [central, oscar, ahmadli, teras].map((raw) => [raw.slug, build(raw as RawProject)]),
);

export function getExplorer(slug: string) {
  return explorers.get(slug);
}

export function explorerSlugs() {
  return [...explorers.keys()];
}

export function getBlock(ex: ProjectExplorer, block: string) {
  return ex.blocks.find((b) => b.id.toLowerCase() === block.toLowerCase());
}

export function getFloor(ex: ProjectExplorer, block: string, floor: number) {
  return getBlock(ex, block)?.floors.find((f) => f.number === floor);
}

export function allApartments(ex: ProjectExplorer) {
  return ex.blocks.flatMap((b) => b.floors.flatMap((f) => f.apartments));
}

export function getApartment(ex: ProjectExplorer, id: string) {
  return allApartments(ex).find((a) => a.id.toLowerCase() === id.toLowerCase());
}

export function explorerStats(ex: ProjectExplorer) {
  const apts = allApartments(ex);
  return {
    blocks: ex.blocks.length,
    floors: ex.blocks.reduce((n, b) => n + b.floors.length, 0),
    apartments: apts.length,
    available: apts.filter((a) => a.availability === "available").length,
  };
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** URL helpers — one place for the explorer's route shape. */
export const explorerHref = {
  building: (slug: string, block?: string) => `/projects/${slug}/explorer${block ? `?block=${block}` : ""}`,
  floor: (slug: string, block: string, floor: number) => `/projects/${slug}/explorer/${block.toLowerCase()}/${floor}`,
  apartment: (slug: string, id: string) => `/projects/${slug}/explorer/apartments/${id}`,
};
