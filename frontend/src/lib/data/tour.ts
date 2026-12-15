/**
 * Illustrative 360° tours.
 *
 * Panoramas are equirectangular (2:1) JPGs in /public/panoramas, downloaded by `npm run assets`
 * from Poly Haven (CC0). They are NOT captures of the real apartment — replace `panorama`
 * with real renders/photos per viewpoint when the client provides them.
 *
 * Angles are in radians: yaw 0 = panorama centre, positive = right; pitch negative = down.
 */

import { asset } from "@/lib/asset";

export interface TourLink {
  /** Target viewpoint id. */
  to: string;
  yaw: number;
  pitch: number;
}

export interface TourInfo {
  id: string;
  title: string;
  text: string;
  yaw: number;
  pitch: number;
}

export interface TourViewpoint {
  id: string;
  label: string;
  panorama: string;
  /** Optional "empty" (unfurnished) panorama from the same camera position. */
  emptyPanorama?: string;
  /** Initial camera direction when arriving at this viewpoint. */
  startYaw?: number;
  /** Position on the minimap image, 0–100 %. */
  map: { x: number; y: number };
  links: TourLink[];
  info?: TourInfo[];
}

export interface TourRoom {
  id: string;
  name: string;
  thumbnail: string;
  viewpoints: TourViewpoint[];
}

export interface Tour {
  id: string;
  projectSlug: string;
  apartmentId: string;
  title: string;
  subtitle: string;
  minimap: string;
  facts: { label: string; value: string }[];
  rooms: TourRoom[];
}

const p = (id: string) => asset(`/panoramas/${id}.jpg`);
const DOWN = -0.32;

export const tours: Tour[] = [
  {
    id: "oscar-a38",
    projectSlug: "oscar",
    apartmentId: "A38",
    title: "Oscar · Apartment A38",
    subtitle: "Floor 06 · 4 rooms · 131 m²",
    minimap: asset("/images/plans/a38-minimap.png"),
    facts: [
      { label: "Area", value: "131 m²" },
      { label: "Rooms", value: "4" },
      { label: "Floor", value: "06" },
      { label: "Availability", value: "Sold · Reference unit" },
    ],
    rooms: [
      {
        id: "zal",
        name: "Zal",
        thumbnail: asset("/images/tour/zal.jpg"),
        viewpoints: [
          {
            id: "zal-1",
            label: "01 · Giriş",
            panorama: p("lythwood_lounge"),
            map: { x: 80.5, y: 51 },
            links: [
              { to: "zal-2", yaw: 0.05, pitch: DOWN },
              { to: "metbex-1", yaw: -0.7, pitch: DOWN },
              { to: "holl-1", yaw: 2.9, pitch: DOWN },
              { to: "eyvan-1", yaw: 0.9, pitch: DOWN },
            ],
            info: [
              {
                id: "windows",
                title: "Floor-to-ceiling windows",
                text: "Large glazed openings bring daylight deep into the living room.",
                yaw: -0.05,
                pitch: 0.25,
              },
              {
                id: "flooring",
                title: "Premium flooring",
                text: "Illustrative finish. Confirm the specification with the sales team.",
                yaw: -0.55,
                pitch: -0.55,
              },
            ],
          },
          {
            id: "zal-2",
            label: "02 · Pəncərə yanı",
            // TODO: second capture position — currently the same panorama, turned towards the room.
            panorama: p("lythwood_lounge"),
            startYaw: Math.PI,
            map: { x: 84, y: 65 },
            links: [
              { to: "zal-1", yaw: Math.PI, pitch: DOWN },
              { to: "eyvan-1", yaw: 1.4, pitch: DOWN },
            ],
          },
        ],
      },
      {
        id: "metbex",
        name: "Mətbəx",
        thumbnail: asset("/images/tour/metbex.jpg"),
        viewpoints: [
          {
            id: "metbex-1",
            label: "01 · Giriş",
            panorama: p("kiara_interior"),
            map: { x: 25, y: 26 },
            links: [
              { to: "metbex-2", yaw: 0.1, pitch: DOWN },
              { to: "holl-1", yaw: 2.6, pitch: DOWN },
              { to: "zal-1", yaw: -2.4, pitch: DOWN },
            ],
          },
          {
            id: "metbex-2",
            label: "02 · İçəri",
            panorama: p("kiara_interior"),
            startYaw: Math.PI / 2,
            map: { x: 34, y: 25 },
            links: [{ to: "metbex-1", yaw: Math.PI, pitch: DOWN }],
          },
        ],
      },
      {
        id: "yataq-1",
        name: "Yataq otağı 1",
        thumbnail: asset("/images/tour/yataq-1.jpg"),
        viewpoints: [
          {
            id: "yataq-1-1",
            label: "01 · Giriş",
            panorama: p("lythwood_room"),
            map: { x: 27, y: 68 },
            links: [
              { to: "yataq-1-2", yaw: 0.2, pitch: DOWN },
              { to: "holl-1", yaw: Math.PI, pitch: DOWN },
            ],
          },
          {
            id: "yataq-1-2",
            label: "02 · İçəri",
            panorama: p("lythwood_room"),
            startYaw: -Math.PI / 2,
            map: { x: 31, y: 74 },
            links: [{ to: "yataq-1-1", yaw: Math.PI, pitch: DOWN }],
          },
        ],
      },
      {
        id: "sq",
        name: "S/Q",
        thumbnail: asset("/images/tour/sq.jpg"),
        viewpoints: [
          {
            id: "sq-1",
            label: "01 · Giriş",
            panorama: p("modern_bathroom"),
            map: { x: 52, y: 23 },
            links: [
              { to: "sq-2", yaw: 0, pitch: DOWN },
              { to: "holl-1", yaw: Math.PI, pitch: DOWN },
            ],
          },
          {
            id: "sq-2",
            label: "02 · İçəri",
            panorama: p("modern_bathroom"),
            startYaw: Math.PI / 2,
            map: { x: 57, y: 28 },
            links: [{ to: "sq-1", yaw: Math.PI, pitch: DOWN }],
          },
        ],
      },
      {
        id: "eyvan",
        name: "Eyvan",
        thumbnail: asset("/images/tour/eyvan.jpg"),
        viewpoints: [
          {
            id: "eyvan-1",
            label: "01 · Giriş",
            panorama: p("illovo_beach_balcony"),
            map: { x: 12.5, y: 45 },
            links: [
              { to: "eyvan-2", yaw: 0.3, pitch: DOWN },
              { to: "zal-1", yaw: Math.PI, pitch: DOWN },
            ],
          },
          {
            id: "eyvan-2",
            label: "02 · İçəri",
            panorama: p("illovo_beach_balcony"),
            startYaw: -Math.PI / 2,
            map: { x: 17, y: 49 },
            links: [{ to: "eyvan-1", yaw: Math.PI, pitch: DOWN }],
          },
        ],
      },
      {
        id: "yataq-2",
        name: "Yataq otağı 2",
        thumbnail: asset("/images/tour/yataq-2.jpg"),
        viewpoints: [
          {
            id: "yataq-2-1",
            label: "01 · Giriş",
            panorama: p("lythwood_room"),
            startYaw: Math.PI / 3,
            map: { x: 42, y: 68 },
            links: [
              { to: "yataq-2-2", yaw: 0.6, pitch: DOWN },
              { to: "holl-1", yaw: -2.6, pitch: DOWN },
            ],
          },
          {
            id: "yataq-2-2",
            label: "02 · İçəri",
            panorama: p("lythwood_room"),
            startYaw: -2,
            map: { x: 47, y: 74 },
            links: [{ to: "yataq-2-1", yaw: Math.PI, pitch: DOWN }],
          },
        ],
      },
      {
        id: "yataq-3",
        name: "Yataq otağı 3",
        thumbnail: asset("/images/tour/yataq-3.jpg"),
        viewpoints: [
          {
            id: "yataq-3-1",
            label: "01 · Giriş",
            panorama: p("kiara_interior"),
            startYaw: -Math.PI / 2,
            map: { x: 56, y: 68 },
            links: [
              { to: "yataq-3-2", yaw: -1.2, pitch: DOWN },
              { to: "holl-1", yaw: 1.9, pitch: DOWN },
            ],
          },
          {
            id: "yataq-3-2",
            label: "02 · İçəri",
            panorama: p("kiara_interior"),
            startYaw: 2.4,
            map: { x: 62, y: 74 },
            links: [{ to: "yataq-3-1", yaw: Math.PI, pitch: DOWN }],
          },
        ],
      },
      {
        id: "holl",
        name: "Holl",
        thumbnail: asset("/images/tour/holl.jpg"),
        viewpoints: [
          {
            id: "holl-1",
            label: "01 · Giriş",
            panorama: p("small_empty_house"),
            map: { x: 48, y: 40 },
            links: [
              { to: "holl-2", yaw: 0, pitch: DOWN },
              { to: "zal-1", yaw: 1.5, pitch: DOWN },
              { to: "metbex-1", yaw: -1.5, pitch: DOWN },
              { to: "sq-1", yaw: -0.6, pitch: DOWN },
              { to: "yataq-1-1", yaw: -2.4, pitch: DOWN },
              { to: "yataq-2-1", yaw: 2.9, pitch: DOWN },
              { to: "yataq-3-1", yaw: 2.3, pitch: DOWN },
            ],
          },
          {
            id: "holl-2",
            label: "02 · İçəri",
            panorama: p("small_empty_house"),
            startYaw: Math.PI,
            map: { x: 54, y: 42 },
            links: [{ to: "holl-1", yaw: Math.PI, pitch: DOWN }],
          },
        ],
      },
    ],
  },
];

export function getTour(id: string) {
  return tours.find((t) => t.id === id);
}

export function getTourForProject(slug: string) {
  return tours.find((t) => t.projectSlug === slug);
}

/** Flattened viewpoint lookup with its room. */
export function viewpointIndex(tour: Tour) {
  const map = new Map<string, { room: TourRoom; viewpoint: TourViewpoint }>();
  for (const room of tour.rooms) for (const viewpoint of room.viewpoints) map.set(viewpoint.id, { room, viewpoint });
  return map;
}

/** Window views: illustrative outlooks by height band. */
export interface WindowView {
  projectSlug: string;
  floors: number[];
  facing: string;
  /** Pick a panorama for a floor. */
  bands: { from: number; to: number; panorama: string; label: string }[];
}

export const windowViews: WindowView[] = [
  {
    projectSlug: "oscar",
    floors: [2, 3, 4, 5, 6, 7, 8, 9],
    facing: "Northeast",
    bands: [
      { from: 2, to: 4, panorama: p("illovo_beach_balcony"), label: "Lower floors" },
      { from: 5, to: 7, panorama: p("hotel_rooftop_balcony"), label: "Middle floors" },
      { from: 8, to: 9, panorama: p("homecoming_center_rooftop"), label: "Upper floors" },
    ],
  },
];

export function getWindowView(slug: string) {
  return windowViews.find((w) => w.projectSlug === slug);
}
