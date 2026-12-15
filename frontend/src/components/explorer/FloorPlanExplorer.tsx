"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Apartment, Availability } from "@/lib/types";

interface Pin {
  room: string;
  label: string;
  x: number;
  y: number;
}

interface FloorPlanExplorerProps {
  floorLabel: string;
  projectName: string;
  plan: string;
  planWidth: number;
  planHeight: number;
  units: Apartment[];
  apartmentHref: string; // base, unit id is appended
  tourPins?: { href: string; pins: Pin[] };
}

const statusText: Record<Availability, string> = { available: "Available", reserved: "Reserved", sold: "Sold" };
const fill: Record<Availability, string> = {
  available: "rgba(49,89,71,0.28)",
  reserved: "rgba(217,183,141,0.45)",
  sold: "rgba(217,183,141,0.45)",
};

const center = (points: string) => {
  const p = points.split(" ").map((xy) => xy.split(",").map(Number));
  const xs = p.map((v) => v[0]);
  const ys = p.map((v) => v[1]);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
};

/**
 * Floor plan with hoverable apartment outlines, linked to the unit list:
 * hovering or focusing a unit on either side highlights it on both.
 */
export function FloorPlanExplorer({
  floorLabel,
  projectName,
  plan,
  planWidth,
  planHeight,
  units,
  apartmentHref,
  tourPins,
}: FloorPlanExplorerProps) {
  const router = useRouter();
  const [active, setActive] = useState<string | null>(null);
  const activeUnit = units.find((u) => u.id === active);
  const href = (id: string) => `${apartmentHref}/${id}`;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_292px]">
      <div className="overflow-hidden bg-white">
        <div className="flex justify-between gap-3 bg-ink px-[14px] py-[11px] text-[10px] font-semibold uppercase tracking-[0.1em]">
          <span className="text-white">{floorLabel} / Plan</span>
          <span className="text-sand">{projectName} &nbsp;/&nbsp; Baku</span>
        </div>

        <div className="relative w-full bg-white" style={{ aspectRatio: `${planWidth} / ${planHeight}` }}>
          <Image src={plan} alt={`${floorLabel} plan, Block A`} fill sizes="(min-width: 1024px) 840px, 100vw" className="object-contain" />
          <svg
            viewBox={`0 0 ${planWidth} ${planHeight}`}
            className="absolute inset-0 h-full w-full"
            onMouseLeave={() => setActive(null)}
            aria-hidden
          >
            {units.map((u) =>
              u.planPolygon ? (
                <polygon
                  key={u.id}
                  points={u.planPolygon}
                  className="cursor-pointer transition-[fill,stroke,stroke-width] duration-[180ms]"
                  fill={u.id === active ? fill[u.availability] : "rgba(0,0,0,0)"}
                  stroke={u.id === active ? "#172923" : "rgba(23,41,35,0)"}
                  strokeWidth={u.id === active ? 3 : 0}
                  strokeLinejoin="round"
                  onMouseEnter={() => setActive(u.id)}
                  onClick={() => router.push(href(u.id))}
                />
              ) : null,
            )}
          </svg>

          {/* Unit label on hover */}
          {activeUnit?.planPolygon && (
            <div
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-ink px-3 py-2 text-center text-white shadow-lg"
              style={{
                left: `${(center(activeUnit.planPolygon).x / planWidth) * 100}%`,
                top: `${(center(activeUnit.planPolygon).y / planHeight) * 100}%`,
              }}
            >
              <p className="font-serif text-[20px] leading-none">{activeUnit.id}</p>
              <p className="mt-1 whitespace-nowrap text-[11px] font-semibold">
                {activeUnit.area} m² · {activeUnit.rooms} {activeUnit.rooms === 1 ? "room" : "rooms"}
              </p>
              <p className="text-[10px] uppercase tracking-[0.08em] text-sand">{statusText[activeUnit.availability]}</p>
            </div>
          )}

          {tourPins?.pins.map((pin) => (
            <Link
              key={pin.room}
              href={`${tourPins.href}?room=${pin.room}`}
              className="group absolute z-20 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
              aria-label={`View ${pin.label} in 360°`}
            >
              <span aria-hidden className="pulse-ring absolute inset-0 rounded-full bg-ink/40" />
              <span aria-hidden className="relative flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">
                +
              </span>
              <span className="pointer-events-none absolute bottom-full mb-1 whitespace-nowrap rounded-[3px] bg-ink px-2 py-1 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                View in 360°
              </span>
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap justify-between gap-3 px-[14px] py-[10px] text-[12px] text-gray">
          <span>Hover a unit on the plan or in the list.</span>
          {tourPins && <span className="font-semibold">360° pins open the illustrative tour.</span>}
        </div>
      </div>

      <aside className="h-fit space-y-[10px] bg-cream p-[18px]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">Block A / Unit list</p>
        <h2 className="font-serif text-[26px]">{units.length} apartments</h2>
        <ul className="space-y-[5px]" onMouseLeave={() => setActive(null)}>
          {units.map((u) => (
            <li key={u.id}>
              <Link
                href={href(u.id)}
                onMouseEnter={() => setActive(u.id)}
                onFocus={() => setActive(u.id)}
                onBlur={() => setActive(null)}
                className={`flex min-h-11 items-center justify-between gap-2 px-[9px] py-[7px] text-[12px] font-semibold transition-colors duration-[180ms] ${
                  u.id === active ? "bg-sand" : "bg-white"
                }`}
              >
                <span>
                  {u.id} &nbsp;·&nbsp; {u.area} m² &nbsp;·&nbsp; {u.rooms} {u.rooms === 1 ? "room" : "rooms"}
                </span>
                <span className="text-[11px] text-gray">{statusText[u.availability]} ↗</span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
