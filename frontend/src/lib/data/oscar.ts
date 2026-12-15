import type { Apartment, Floor } from "@/lib/types";
import { asset } from "@/lib/asset";

/**
 * Oscar · Block A — facade, floors and apartments.
 * Facade polygons come from the Figma "Facade hotspot / floor NN" vectors, in the
 * 760×617 coordinate space of the elevation drawing (/images/building.jpg, cover-cropped).
 */
export const ELEVATION = { width: 760, height: 617, image: asset("/images/building.jpg") };

const polygons: Record<number, string> = {
  2: "25.6,499.2 127.6,492.0 166.4,493.3 185.5,488.7 726.4,503.2 726.4,547.2 184.9,541.3 164.5,547.2 125.0,549.9 24.3,551.9",
  3: "25.7,443.3 127.7,424.2 163.2,419.6 184.9,415.7 728.5,449.9 724.5,499.9 185.6,486.1 165.2,490.0 129.0,490.0 25.7,496.6",
  4: "25.7,388.1 129.0,359.8 165.9,363.1 187.6,357.8 725.2,403.2 725.8,447.3 186.9,413.7 161.9,417.7 129.0,421.6 25.7,440.7",
  5: "25.7,332.1 125.7,300.6 163.2,299.2 183.6,290.7 728.4,350.6 725.1,399.2 186.9,354.5 163.8,359.8 125.0,357.8 25.0,384.1",
  6: "25.7,278.9 127.0,236.8 163.9,238.7 184.9,226.9 726.5,304.5 725.8,347.3 183.6,287.4 161.2,296.6 125.1,297.3 25.7,328.2",
  7: "25.7,222.3 127.0,171.7 163.2,177.0 183.6,167.1 725.8,252.6 726.5,288.8 729.8,302.6 183.0,224.3 163.2,235.5 127.7,234.2 25.7,275.0",
  8: "24.3,165.7 128.3,107.8 162.5,113.1 185.5,100.6 725.1,203.2 725.1,250.6 184.9,164.4 162.5,173.0 125.0,169.0 25.6,219.7",
  9: "25.7,104.6 126.4,43.4 163.9,50.0 184.9,37.5 725.8,156.6 725.8,200.6 185.6,98.7 162.6,110.5 128.3,104.6 25.7,162.5",
};

export const floors: Floor[] = [9, 8, 7, 6, 5, 4, 3, 2].map((n) => ({
  number: n,
  plan: asset(`/images/plans/floor${n}.png`),
  facadePolygon: polygons[n],
}));

/** Floor-plan images are 1088×464; unit outlines below use that coordinate space. */
export const FLOOR_PLAN = { width: 1088, height: 464 };

/**
 * Unit outlines on the floor plan, traced from the colour-coded drawing.
 * Index = position in the stack (A33…A40 on floor 06, A49…A56 on floor 08, …).
 */
const planPolygons = [
  "651,13 801,13 801,150 844,150 844,228 651,228", // A33 · 65 m²
  "801,13 1029,13 1029,66 1075,66 1075,228 844,228 844,150 801,150", // A34 · 93 m²
  "784,283 944,283 944,236 1073,236 1073,443 784,443", // A35 · 91 m²
  "601,283 784,283 784,445 601,445", // A36 · 53 m²
  "409,283 601,283 601,445 409,445", // A37 · 54 m²
  "19,236 269,236 269,283 409,283 409,443 66,443 66,393 19,393", // A38 · 131 m²
  "66,10 341,10 341,228 14,228 14,66 66,66", // A39 · 123 m²
  "344,13 496,13 496,228 344,228", // A40 · 56 m²
];

/** The eight unit positions on a typical floor (from the floor 06 list in Figma). */
const stack: { area: number; rooms: number }[] = [
  { area: 65, rooms: 1 },
  { area: 93, rooms: 3 },
  { area: 91, rooms: 3 },
  { area: 53, rooms: 1 },
  { area: 54, rooms: 1 },
  { area: 131, rooms: 4 },
  { area: 123, rooms: 3 },
  { area: 56, rooms: 1 },
];

/** Unit numbers run A01–A64 bottom-up: floor 02 = A01–A08 … floor 06 = A33–A40. */
export const apartments: Apartment[] = floors
  .slice()
  .reverse()
  .flatMap((floor) =>
    stack.map((s, i) => {
      const n = (floor.number - 2) * 8 + i + 1;
      const id = `A${String(n).padStart(2, "0")}`;
      return {
        id,
        floor: floor.number,
        block: "A",
        area: s.area,
        rooms: s.rooms,
        // TODO: load live availability from the sales API. Figma marks every unit as sold.
        availability: "sold" as const,
        // Unit drawings exist for the floor 06 stack (A33–A40); other floors share the same stack.
        plan: asset(`/images/plans/apt${33 + i}.png`),
        planPolygon: planPolygons[i],
        tourId: id === "A38" ? "oscar-a38" : undefined,
      };
    }),
  );

export function getFloor(n: number) {
  return floors.find((f) => f.number === n);
}

export function getApartment(id: string) {
  return apartments.find((a) => a.id.toLowerCase() === id.toLowerCase());
}

export function apartmentsOnFloor(n: number) {
  return apartments.filter((a) => a.floor === n);
}

export const pad2 = (n: number) => String(n).padStart(2, "0");

/** 360° pins on the floor plan image (percent of the 840×358 plan), linked to tour rooms of A38. */
export const floorPlanTourPins = [
  { room: "zal", label: "Zal", x: 33.5, y: 79.1 },
  { room: "metbex", label: "Mətbəx", x: 9.2, y: 59.2 },
  { room: "yataq-1", label: "Yataq otağı 1", x: 11.1, y: 84.6 },
  { room: "sq", label: "S/Q", x: 18.5, y: 51.4 },
  { room: "eyvan", label: "Eyvan", x: 2.7, y: 75.4 },
];
