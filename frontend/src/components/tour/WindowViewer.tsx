"use client";

import "@photo-sphere-viewer/core/index.css";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { WindowView } from "@/lib/data/tour";
import { prefersReducedMotion, usePanorama } from "./usePanorama";

interface WindowViewerProps {
  view: WindowView;
  projectName: string;
  backHref: string;
  floorHref: (floor: number) => string;
  initialFloor: number;
}

const pad = (n: number) => String(n).padStart(2, "0");
const bandFor = (v: WindowView, floor: number) => v.bands.find((b) => floor >= b.from && floor <= b.to) ?? v.bands[0];

export function WindowViewer({ view, projectName, backHref, floorHref, initialFloor }: WindowViewerProps) {
  const floors = view.floors;
  const [floor, setFloor] = useState(floors.includes(initialFloor) ? initialFloor : floors[0]);
  const [yaw, setYaw] = useState(0);
  const { containerRef, api, error } = usePanorama(bandFor(view, floor).panorama);

  // Higher floors look slightly further down over the city.
  const pitchFor = (f: number) => -0.04 - ((f - floors[0]) / Math.max(1, floors.at(-1)! - floors[0])) * 0.18;

  useEffect(() => {
    if (!api) return;
    const onPos = (e: { position: { yaw: number } }) => setYaw(e.position.yaw);
    api.viewer.addEventListener("position-updated", onPos as never);
    return () => api.viewer.removeEventListener("position-updated", onPos as never);
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const reduce = prefersReducedMotion();
    const url = bandFor(view, floor).panorama;
    const position = { yaw: api.viewer.getPosition().yaw, pitch: pitchFor(floor) };
    if (api.viewer.config.panorama !== url) {
      api.viewer.setPanorama(url, { position, transition: reduce ? false : { speed: 700 }, showLoader: false }).catch(() => {});
    } else if (reduce) {
      api.viewer.rotate(position);
    } else {
      api.viewer.animate({ ...position, speed: 800 });
    }
    const q = new URLSearchParams(window.location.search);
    q.set("floor", String(floor));
    window.history.replaceState(null, "", `?${q}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, floor]);

  const top = floors.at(-1)!;
  const bottom = floors[0];

  return (
    <div className="fixed inset-0 overflow-hidden bg-coal text-white">
      <div ref={containerRef} className="absolute inset-0" role="application" aria-label={`Illustrative view from floor ${floor}`} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(16,32,28,0.55)_100%)]" />
      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-3 rounded-[5px] bg-ink p-6">
            <p className="font-serif text-[26px]">View unavailable</p>
            <p className="text-[14px] text-mist">{error}</p>
          </div>
        </div>
      )}

      <header className="absolute inset-x-0 top-0 z-20 flex items-center gap-2.5 bg-coal/95 px-3 py-3 sm:px-6">
        <Link href={backHref} className="flex h-11 w-11 items-center justify-center rounded-[5px] hover:bg-ink" aria-label="Back to the building explorer">
          ←
        </Link>
        <div>
          <p className="text-[14px] font-semibold">{projectName} · Window view</p>
          <p className="text-[12px] text-sand">Illustrative city views</p>
        </div>
      </header>

      <div className="absolute left-3 top-[84px] z-10 max-w-[402px] space-y-1.5 rounded-[3px] bg-coal/90 px-4 py-3.5 sm:left-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-sand">
          Window view &nbsp;/&nbsp; {view.facing}
        </p>
        <p className="font-serif text-[30px] leading-tight sm:text-[38px]" aria-live="polite">
          The view from floor {pad(floor)}
        </p>
        <p className="text-[13px]">Illustrative height study · not a verified view</p>
      </div>

      {/* Compass */}
      <div
        aria-hidden
        className="absolute bottom-[96px] left-3 z-10 h-[83px] w-[83px] rounded-full bg-coal/90 text-[10px] font-semibold sm:bottom-6 sm:left-6"
      >
        <div className="absolute inset-0" style={{ transform: `rotate(${(-yaw * 180) / Math.PI}deg)` }}>
          <span className="absolute left-1/2 top-1.5 -translate-x-1/2 text-sand">N</span>
          <span className="absolute right-2 top-1/2 -translate-y-1/2">E</span>
          <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2">S</span>
          <span className="absolute left-2 top-1/2 -translate-y-1/2">W</span>
        </div>
        <span className="absolute left-1/2 top-1/2 h-0 w-0 -translate-x-1/2 -translate-y-full border-x-[6px] border-b-[16px] border-x-transparent border-b-sand" />
      </div>

      {/* Floor selector */}
      <div className="absolute right-3 top-[84px] z-10 w-[170px] space-y-2.5 rounded-[3px] bg-paper p-3.5 text-ink sm:right-6 sm:w-[198px]">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">
          Elevation / Floors {pad(bottom)}–{pad(top)}
        </p>
        <p className="font-serif text-[29px] leading-none">Floor {pad(floor)}</p>
        <label className="sr-only" htmlFor="floor-range">
          Floor
        </label>
        <div className="flex gap-3">
          <input
            id="floor-range"
            type="range"
            min={bottom}
            max={top}
            step={1}
            value={floor}
            onChange={(e) => setFloor(Number(e.target.value))}
            className="h-[200px] w-6 cursor-pointer accent-[#172923] [writing-mode:vertical-lr] [direction:rtl]"
            aria-valuetext={`Floor ${floor}`}
          />
          <ul className="flex flex-col-reverse justify-between py-0.5 text-[10px] font-semibold">
            {floors.map((f) => (
              <li key={f}>
                <button
                  type="button"
                  onClick={() => setFloor(f)}
                  className={`text-left leading-none transition-colors ${f === floor ? "text-ink" : "text-gray hover:text-ink"}`}
                  aria-label={`Floor ${f}`}
                >
                  {f === floor ? "● " : ""}Floor {f}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="absolute bottom-3 right-3 z-10 rounded-[3px] bg-coal/95 p-2 sm:bottom-6 sm:right-6">
        <Link
          href={floorHref(floor)}
          className="inline-flex min-h-12 items-center rounded-[5px] bg-sand px-[17px] text-[12px] font-semibold text-ink hover:bg-[#e4c7a3]"
        >
          See apartments on this floor ↗
        </Link>
      </div>
    </div>
  );
}
