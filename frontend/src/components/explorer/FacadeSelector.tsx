"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Floor } from "@/lib/types";

interface FacadeSelectorProps {
  projectSlug: string;
  image: string;
  width: number;
  height: number;
  floors: Floor[];
  storeys: number;
  totalApartments: number;
  hasWindowView: boolean;
  /** Floor highlighted on load. */
  initialFloor?: number;
}

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Facade with clickable floor polygons + an accessible floor-button rail.
 * Hover/focus on either selects the same floor (it stays selected); click opens the floor plan.
 */
export function FacadeSelector({ projectSlug, image, width, height, floors, storeys, totalApartments, hasWindowView, initialFloor }: FacadeSelectorProps) {
  const router = useRouter();
  const [active, setActive] = useState<number | null>(initialFloor ?? null);
  const href = (n: number) => `/projects/${projectSlug}/explorer/floors/${n}`;
  const activeFloor = floors.find((f) => f.number === active);
  const range = `${pad(Math.min(...floors.map((f) => f.number)))}–${pad(Math.max(...floors.map((f) => f.number)))}`;

  // Label position: left edge of the polygon's first point.
  const labelPos = (f: Floor) => {
    const [x, y] = f.facadePolygon.split(" ")[0].split(",").map(Number);
    return { left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%` };
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_292px]">
      <div className="overflow-hidden bg-white">
        <div className="flex justify-between gap-3 bg-ink px-[14px] py-[11px] text-[10px] font-semibold uppercase tracking-[0.1em]">
          <span className="text-white">Elevation / Block A</span>
          <span className="text-sand">Oscar &nbsp;/&nbsp; Baku</span>
        </div>
        <div className="flex justify-center bg-[#CCD2C9]">
          <div className="relative w-full max-w-[760px]">
            <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto w-full" role="img" aria-label="Oscar facade — select a floor">
              <image href={image} width={width} height={height} preserveAspectRatio="xMidYMid slice" />
              {floors.map((f) => {
                const on = f.number === active;
                return (
                  <polygon
                    key={f.number}
                    points={f.facadePolygon}
                    className="cursor-pointer outline-none transition-[fill,stroke] duration-[180ms]"
                    fill={on ? "rgba(217,183,141,0.55)" : "rgba(217,183,141,0)"}
                    stroke={on ? "#172923" : "transparent"}
                    strokeWidth={2}
                    tabIndex={-1}
                    aria-hidden
                    onMouseEnter={() => setActive(f.number)}
                    onClick={() => router.push(href(f.number))}
                  />
                );
              })}
            </svg>
            {activeFloor && (
              <span
                className="pointer-events-none absolute -translate-y-full rounded-[3px] bg-ink px-2 py-1.5 text-[11px] font-semibold text-white"
                style={labelPos(activeFloor)}
              >
                Floor {pad(activeFloor.number)}
              </span>
            )}
          </div>
        </div>
        <p className="px-[14px] py-[10px] text-[12px] text-gray">Select the facade or use the floor controls.</p>
      </div>

      <aside className="h-fit space-y-[10px] bg-cream p-[18px]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">Block A / Residential levels</p>
        <h2 className="font-serif text-[29px]">Floors {range}</h2>
        <ul className="grid grid-cols-4 gap-[7px]" aria-label="Floors">
          {floors.map((f) => (
            <li key={f.number}>
              <Link
                href={href(f.number)}
                onMouseEnter={() => setActive(f.number)}
                onFocus={() => setActive(f.number)}
                aria-label={`Floor ${pad(f.number)}`}
                className={`flex min-h-11 items-center justify-center rounded-[5px] border text-[12px] font-semibold transition-colors duration-[180ms] ${
                  f.number === active ? "border-ink bg-ink text-white" : "border-line bg-white text-ink"
                }`}
              >
                {pad(f.number)}
              </Link>
            </li>
          ))}
        </ul>
        <hr className="border-line" />
        <p className="text-[13px] font-semibold">
          {storeys} storeys &nbsp;/&nbsp; {totalApartments} apartments
        </p>
        <p className="text-[12px] text-gray">Architectural rendering shown. Availability can change.</p>
        {hasWindowView && (
          <div className="space-y-[7px] pt-1">
            <p className="text-[12px] font-semibold uppercase text-gray">
              {active ? `Floor ${pad(active)} · example outlook` : "Example outlook"}
            </p>
            <Link
              href={`/projects/${projectSlug}/window-view${active ? `?floor=${active}` : ""}`}
              className="inline-flex min-h-12 items-center rounded-[5px] border border-line bg-paper px-[17px] text-[12px] font-semibold transition-colors hover:border-green"
            >
              Window view from this floor ↗
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
