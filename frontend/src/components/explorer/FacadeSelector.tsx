"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@/lib/useQuery";

export interface FacadeFloor {
  block: string;
  number: number;
  polygon: string;
  href: string;
  apartments: number;
  available: number;
}

interface FacadeSelectorProps {
  projectName: string;
  facade: { src: string; width: number; height: number };
  floors: FacadeFloor[];
  blocks: string[];
  /** Base URL of the window view; "?floor=N" is appended. */
  windowViewHref?: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
const key = (f: { block: string; number: number }) => `${f.block}-${f.number}`;

/**
 * Building facade with a clickable outline per floor (all blocks), plus an accessible
 * block/floor rail. Hover or focus selects a floor on both; click opens its plan.
 */
export function FacadeSelector({ projectName, facade, floors, blocks, windowViewHref }: FacadeSelectorProps) {
  const router = useRouter();
  const query = useQuery();
  const [block, setBlock] = useState(blocks[0]);
  const [active, setActive] = useState<string | null>(null);

  // ?block=B pre-selects a block (links back from a floor page)
  useEffect(() => {
    const b = query?.get("block")?.toUpperCase();
    if (b && blocks.includes(b)) setBlock(b);
  }, [query, blocks]);

  const activeFloor = floors.find((f) => key(f) === active);
  const blockFloors = useMemo(() => floors.filter((f) => f.block === block), [floors, block]);
  const multi = blocks.length > 1;
  const blockStats = {
    floors: blockFloors.length,
    apartments: blockFloors.reduce((n, f) => n + f.apartments, 0),
    available: blockFloors.reduce((n, f) => n + f.available, 0),
  };

  const select = (f: FacadeFloor) => {
    setActive(key(f));
    if (f.block !== block) setBlock(f.block);
  };

  // Label anchored at the polygon's top-left corner
  const labelPos = (f: FacadeFloor) => {
    const pts = f.polygon.split(" ").map((p) => p.split(",").map(Number));
    const x = Math.min(...pts.map((p) => p[0]));
    const y = Math.min(...pts.map((p) => p[1]));
    return { left: `${(x / facade.width) * 100}%`, top: `${(y / facade.height) * 100}%` };
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_292px]">
      <div className="overflow-hidden bg-white">
        <div className="flex justify-between gap-3 bg-ink px-[14px] py-[11px] text-[10px] font-semibold uppercase tracking-[0.1em]">
          <span className="text-white">Elevation{multi ? ` / Blocks ${blocks.join(" · ")}` : ` / Block ${blocks[0]}`}</span>
          <span className="text-sand">{projectName} &nbsp;/&nbsp; Baku</span>
        </div>
        <div className="relative bg-[#CCD2C9]" style={{ aspectRatio: `${facade.width} / ${facade.height}` }}>
          <Image src={facade.src} alt={`${projectName} facade`} fill priority sizes="(min-width: 1024px) 860px, 100vw" className="object-cover" />
          <svg
            viewBox={`0 0 ${facade.width} ${facade.height}`}
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label={`${projectName} facade — select a floor`}
            onMouseLeave={() => setActive(null)}
          >
            {floors.map((f) => {
              const on = key(f) === active;
              const soldOut = f.available === 0;
              return (
                <polygon
                  key={key(f)}
                  points={f.polygon}
                  className="cursor-pointer transition-[fill,stroke] duration-[180ms]"
                  fill={on ? (soldOut ? "rgba(80,96,88,0.45)" : "rgba(217,183,141,0.6)") : "rgba(0,0,0,0)"}
                  stroke={on ? "#172923" : "transparent"}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  aria-hidden
                  onMouseEnter={() => select(f)}
                  onClick={() => router.push(f.href)}
                />
              );
            })}
          </svg>
          {activeFloor && (
            <span
              className="pointer-events-none absolute -translate-y-[calc(100%+4px)] whitespace-nowrap rounded-[3px] bg-ink px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg"
              style={labelPos(activeFloor)}
            >
              {multi && `Block ${activeFloor.block} · `}Floor {pad(activeFloor.number)}
              <span className="ml-2 text-sand">
                {activeFloor.available > 0 ? `${activeFloor.available} available` : "Sold out"}
              </span>
            </span>
          )}
        </div>
        <p className="px-[14px] py-[10px] text-[12px] text-gray">Select a floor on the facade or use the floor controls.</p>
      </div>

      <aside className="h-fit space-y-[10px] bg-cream p-[18px]">
        {multi && (
          <div role="tablist" aria-label="Blocks" className="flex flex-wrap gap-1.5 pb-1">
            {blocks.map((b) => (
              <button
                key={b}
                role="tab"
                type="button"
                aria-selected={b === block}
                onClick={() => {
                  setBlock(b);
                  setActive(null);
                }}
                className={`min-h-11 min-w-11 rounded-[5px] border px-3 text-[12px] font-semibold transition-colors ${
                  b === block ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-green"
                }`}
              >
                Block {b}
              </button>
            ))}
          </div>
        )}
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">Block {block} / Residential levels</p>
        <h2 className="font-serif text-[29px]">
          Floors {pad(Math.min(...blockFloors.map((f) => f.number)))}–{pad(Math.max(...blockFloors.map((f) => f.number)))}
        </h2>
        <ul className="grid max-h-[300px] grid-cols-4 gap-[7px] overflow-y-auto pr-1" aria-label={`Floors in block ${block}`}>
          {blockFloors.map((f) => {
            const on = key(f) === active;
            return (
              <li key={key(f)}>
                <Link
                  href={f.href}
                  onMouseEnter={() => select(f)}
                  onFocus={() => select(f)}
                  aria-label={`Floor ${pad(f.number)}, ${f.available} of ${f.apartments} available`}
                  className={`relative flex min-h-11 items-center justify-center rounded-[5px] border text-[12px] font-semibold transition-colors duration-[180ms] ${
                    on ? "border-ink bg-ink text-white" : "border-line bg-white hover:border-green"
                  } ${on ? "" : f.available === 0 ? "text-gray" : "text-ink"}`}
                >
                  {pad(f.number)}
                  {f.available > 0 && <span aria-hidden className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-green" />}
                </Link>
              </li>
            );
          })}
        </ul>
        <hr className="border-line" />
        <p className="text-[13px] font-semibold">
          {blockStats.floors} floors &nbsp;/&nbsp; {blockStats.apartments} apartments
        </p>
        <p className="text-[12px] text-gray">
          <span aria-hidden className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-green align-middle" />
          {blockStats.available > 0 ? `${blockStats.available} available in block ${block}.` : `Block ${block} is sold out.`}{" "}
          Availability can change.
        </p>
        {windowViewHref && (
          <div className="space-y-[7px] pt-1">
            <p className="text-[12px] font-semibold uppercase text-gray">
              {activeFloor ? `Floor ${pad(activeFloor.number)} · example outlook` : "Example outlook"}
            </p>
            <Link
              href={`${windowViewHref}?floor=${activeFloor?.number ?? blockFloors[Math.floor(blockFloors.length / 2)].number}`}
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
