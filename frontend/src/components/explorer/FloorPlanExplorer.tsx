"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Availability } from "@/lib/types";

export interface PlanUnit {
  id: string;
  no: string;
  rooms: number;
  area: number;
  availability: Availability;
  polygon: string;
  href: string;
  tourHref?: string;
}

interface FloorPlanExplorerProps {
  title: string; // e.g. "Block B · Floor 10"
  projectName: string;
  plan: string | null;
  planWidth: number;
  planHeight: number;
  units: PlanUnit[];
}

const statusText: Record<Availability, string> = { available: "Available", reserved: "Reserved", sold: "Sold" };
const hoverFill: Record<Availability, string> = {
  available: "rgba(49,89,71,0.35)",
  reserved: "rgba(217,183,141,0.5)",
  sold: "rgba(80,96,88,0.35)",
};

const bbox = (points: string) => {
  const p = points.split(" ").map((xy) => xy.split(",").map(Number));
  const xs = p.map((v) => v[0]);
  const ys = p.map((v) => v[1]);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
};

/**
 * Floor plan with hoverable apartment outlines, linked to the unit list:
 * hovering or focusing a unit on either side highlights it on both.
 * Available units carry a light green tint so they're easy to spot.
 */
export function FloorPlanExplorer({ title, projectName, plan, planWidth, planHeight, units }: FloorPlanExplorerProps) {
  const router = useRouter();
  const [active, setActive] = useState<string | null>(null);
  const activeUnit = units.find((u) => u.id === active);
  const available = units.filter((u) => u.availability === "available").length;
  const portrait = planHeight > planWidth;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_292px]">
      <div className="overflow-hidden bg-white">
        <div className="flex justify-between gap-3 bg-ink px-[14px] py-[11px] text-[10px] font-semibold uppercase tracking-[0.1em]">
          <span className="text-white">{title} / Plan</span>
          <span className="text-sand">{projectName} &nbsp;/&nbsp; Baku</span>
        </div>

        <div className="flex justify-center bg-white">
          <div
            className={`relative w-full ${portrait ? "max-w-[520px]" : ""}`}
            style={{ aspectRatio: `${planWidth} / ${planHeight}` }}
          >
            {plan && <Image src={plan} alt={`${title} plan`} fill sizes="(min-width: 1024px) 840px, 100vw" className="object-contain" />}
            <svg
              viewBox={`0 0 ${planWidth} ${planHeight}`}
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              onMouseLeave={() => setActive(null)}
              aria-hidden
            >
              {units.map((u) => {
                const on = u.id === active;
                return (
                  <polygon
                    key={u.id}
                    points={u.polygon}
                    className="cursor-pointer transition-[fill,stroke,stroke-width] duration-[180ms]"
                    fill={on ? hoverFill[u.availability] : u.availability === "available" ? "rgba(49,89,71,0.12)" : "rgba(0,0,0,0)"}
                    stroke={on ? "#172923" : "rgba(23,41,35,0)"}
                    strokeWidth={on ? 3 : 0}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    onMouseEnter={() => setActive(u.id)}
                    onClick={() => router.push(u.href)}
                  />
                );
              })}
            </svg>

            {activeUnit && (
              <div
                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2 rounded-[3px] bg-ink px-3 py-2 text-center text-white shadow-lg"
                style={{
                  left: `${(bbox(activeUnit.polygon).x / planWidth) * 100}%`,
                  top: `${(bbox(activeUnit.polygon).y / planHeight) * 100}%`,
                }}
              >
                <p className="font-serif text-[20px] leading-none">№ {activeUnit.no}</p>
                <p className="mt-1 whitespace-nowrap text-[11px] font-semibold">
                  {activeUnit.area} m² · {activeUnit.rooms} {activeUnit.rooms === 1 ? "room" : "rooms"}
                </p>
                <p className={`text-[10px] uppercase tracking-[0.08em] ${activeUnit.availability === "available" ? "text-[#9fd3b4]" : "text-sand"}`}>
                  {statusText[activeUnit.availability]}
                </p>
              </div>
            )}

            {units
              .filter((u) => u.tourHref)
              .map((u) => (
                <Link
                  key={`tour-${u.id}`}
                  href={u.tourHref!}
                  className="group absolute z-20 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                  style={{
                    left: `${(bbox(u.polygon).x / planWidth) * 100}%`,
                    top: `${((bbox(u.polygon).y / planHeight) * 100 + 14).toFixed(1)}%`,
                  }}
                  aria-label={`Apartment ${u.no}: open the 360° tour`}
                >
                  <span aria-hidden className="pulse-ring absolute inset-0 rounded-full bg-ink/40" />
                  <span aria-hidden className="relative flex h-7 w-7 items-center justify-center rounded-full bg-ink text-[9px] font-semibold text-white">
                    360°
                  </span>
                  <span className="pointer-events-none absolute bottom-full mb-1 whitespace-nowrap rounded-[3px] bg-ink px-2 py-1 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    Open the 360° tour
                  </span>
                </Link>
              ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-[14px] py-[10px] text-[12px] text-gray">
          <span>Hover a unit on the plan or in the list.</span>
          <span className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-[2px] bg-green/40" /> Available
            </span>
            <span className="flex items-center gap-1.5">
              <span aria-hidden className="h-2.5 w-2.5 rounded-[2px] border border-line bg-white" /> Sold
            </span>
          </span>
        </div>
      </div>

      <aside className="h-fit space-y-[10px] bg-cream p-[18px]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">{title} / Unit list</p>
        <h2 className="font-serif text-[26px]">
          {units.length} apartments
          {available > 0 && <span className="ml-2 align-middle text-[13px] font-semibold text-green">· {available} available</span>}
        </h2>
        <ul className="space-y-[5px]" onMouseLeave={() => setActive(null)}>
          {units.map((u) => (
            <li key={u.id}>
              <Link
                href={u.href}
                onMouseEnter={() => setActive(u.id)}
                onFocus={() => setActive(u.id)}
                onBlur={() => setActive(null)}
                className={`flex min-h-11 items-center justify-between gap-2 px-[9px] py-[7px] text-[12px] font-semibold transition-colors duration-[180ms] ${
                  u.id === active ? "bg-sand" : "bg-white"
                }`}
              >
                <span>
                  № {u.no} &nbsp;·&nbsp; {u.area} m² &nbsp;·&nbsp; {u.rooms} {u.rooms === 1 ? "room" : "rooms"}
                </span>
                <span className={`text-[11px] ${u.availability === "available" ? "text-green" : "text-gray"}`}>
                  {statusText[u.availability]} ↗
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
