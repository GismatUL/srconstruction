"use client";

import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/markers-plugin/index.css";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Tour } from "@/lib/data/tour";
import { viewpointIndex } from "@/lib/data/tour";
import { infoMarkerHtml, linkMarkerHtml } from "./markers";
import { prefersReducedMotion, usePanorama } from "./usePanorama";

interface VirtualTourProps {
  tour: Tour;
  backHref: string;
  consultationHref: string;
  windowViewHref?: string;
  initialViewpoint?: string;
}

const HINT_KEY = "sr-tour-hint-dismissed";

export function VirtualTour({ tour, backHref, consultationHref, windowViewHref, initialViewpoint }: VirtualTourProps) {
  const index = useMemo(() => viewpointIndex(tour), [tour]);
  const first = (initialViewpoint && index.get(initialViewpoint)?.viewpoint) || tour.rooms[0].viewpoints[0];

  const [vpId, setVpId] = useState(first.id);
  const [night, setNight] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [factsOpen, setFactsOpen] = useState(true);
  const [hint, setHint] = useState(false);
  const [info, setInfo] = useState<{ title: string; text: string } | null>(null);
  const [yaw, setYaw] = useState(first.startYaw ?? 0);
  const [shareMsg, setShareMsg] = useState("");
  const [gyroOn, setGyroOn] = useState(false);
  const [gyroSupported, setGyroSupported] = useState(false);
  const [busy, setBusy] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const { containerRef, api, error } = usePanorama(first.panorama, first.startYaw ?? 0);
  const current = index.get(vpId)!;
  const vp = current.viewpoint;
  const room = current.room;
  const roomIdx = tour.rooms.findIndex((r) => r.id === room.id);
  const canEmpty = !!vp.emptyPanorama;
  const panoramaUrl = empty && vp.emptyPanorama ? vp.emptyPanorama : vp.panorama;

  // First-time hint
  useEffect(() => {
    try {
      setHint(localStorage.getItem(HINT_KEY) !== "1");
    } catch {
      setHint(true);
    }
  }, []);
  const dismissHint = () => {
    setHint(false);
    try {
      localStorage.setItem(HINT_KEY, "1");
    } catch {}
  };

  // Track camera direction for the minimap cone; hide hint on first drag.
  useEffect(() => {
    if (!api) return;
    const onPos = (e: { position: { yaw: number } }) => setYaw(e.position.yaw);
    const onDrag = () => hint && dismissHint();
    api.viewer.addEventListener("position-updated", onPos as never);
    api.viewer.addEventListener("click", onDrag as never);
    api.gyroscope?.isSupported().then(setGyroSupported).catch(() => setGyroSupported(false));
    return () => {
      api.viewer.removeEventListener("position-updated", onPos as never);
      api.viewer.removeEventListener("click", onDrag as never);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  // Markers for the current viewpoint
  useEffect(() => {
    if (!api) return;
    api.markers.setMarkers([
      ...vp.links.map((l) => {
        const target = index.get(l.to);
        const sameRoom = target?.room.id === room.id;
        const label = sameRoom ? target!.viewpoint.label : (target?.room.name ?? l.to);
        return {
          id: `link:${l.to}`,
          position: { yaw: l.yaw, pitch: l.pitch },
          html: linkMarkerHtml(label, sameRoom),
          size: { width: 112, height: 74 },
          anchor: "center center",
          data: { to: l.to },
        };
      }),
      ...(vp.info ?? []).map((i) => ({
        id: `info:${i.id}`,
        position: { yaw: i.yaw, pitch: i.pitch },
        html: infoMarkerHtml(),
        size: { width: 36, height: 36 },
        anchor: "center center",
        tooltip: { content: i.title, position: "top center" },
        data: { info: i },
      })),
    ]);
  }, [api, vp, room.id, index]);

  const goTo = useCallback(
    async (id: string, opts: { keepYaw?: boolean } = {}) => {
      const target = index.get(id);
      if (!api || !target || id === vpId || busy) return;
      setBusy(true);
      setInfo(null);
      const t = target.viewpoint;
      const url = empty && t.emptyPanorama ? t.emptyPanorama : t.panorama;
      const nextYaw = opts.keepYaw ? api.viewer.getPosition().yaw : (t.startYaw ?? 0);
      const reduce = prefersReducedMotion();
      try {
        // "Step forward": short zoom-in before the crossfade.
        if (!reduce) await api.viewer.animate({ zoom: Math.min(100, api.viewer.getZoomLevel() + 25), speed: 900 });
        await api.viewer.setPanorama(url, {
          position: { yaw: nextYaw, pitch: 0 },
          zoom: 20,
          transition: reduce ? false : { speed: 700 },
          showLoader: false,
        });
        setVpId(id);
        if (empty && !t.emptyPanorama) setEmpty(false);
        const q = new URLSearchParams(window.location.search);
        q.set("vp", id);
        q.delete("room");
        window.history.replaceState(null, "", `?${q}`);
      } catch (e) {
        console.error(e);
      } finally {
        setBusy(false);
      }
    },
    [api, index, vpId, busy, empty],
  );

  // Marker clicks
  useEffect(() => {
    if (!api) return;
    const onSelect = (e: { marker: { data?: { to?: string; info?: { title: string; text: string } } } }) => {
      dismissHint();
      const d = e.marker.data;
      if (d?.to) goTo(d.to, { keepYaw: index.get(d.to)?.room.id === room.id });
      if (d?.info) setInfo({ title: d.info.title, text: d.info.text });
    };
    api.markers.addEventListener("select-marker", onSelect as never);
    return () => api.markers.removeEventListener("select-marker", onSelect as never);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, goTo, room.id, index]);

  // Furnished / empty: reload the same viewpoint keeping the camera direction.
  useEffect(() => {
    if (!api) return;
    const pos = api.viewer.getPosition();
    api.viewer
      .setPanorama(panoramaUrl, { position: pos, transition: prefersReducedMotion() ? false : { speed: 500 }, showLoader: false })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empty]);

  // Keyboard: ← → rotate, PageUp/PageDown change room
  useEffect(() => {
    if (!api) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input,textarea,select")) return;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const p = api.viewer.getPosition();
        api.viewer.rotate({ yaw: p.yaw + (e.key === "ArrowLeft" ? -0.3 : 0.3), pitch: p.pitch });
        dismissHint();
      }
      if (e.key === "PageDown") goTo(tour.rooms[(roomIdx + 1) % tour.rooms.length].viewpoints[0].id);
      if (e.key === "PageUp") goTo(tour.rooms[(roomIdx - 1 + tour.rooms.length) % tour.rooms.length].viewpoints[0].id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, goTo, roomIdx]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else wrapRef.current?.requestFullscreen?.();
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: tour.title, url });
      else {
        await navigator.clipboard.writeText(url);
        setShareMsg("Link copied");
        setTimeout(() => setShareMsg(""), 2000);
      }
    } catch {}
  };

  const toggleGyro = async () => {
    if (!api?.gyroscope) return;
    try {
      // iOS needs an explicit permission prompt from a user gesture.
      const D = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      if (!gyroOn && typeof D?.requestPermission === "function") {
        if ((await D.requestPermission()) !== "granted") return;
      }
      await api.gyroscope.toggle();
      setGyroOn(api.gyroscope.isEnabled());
      dismissHint();
    } catch {}
  };

  return (
    <div ref={wrapRef} className="fixed inset-0 overflow-hidden bg-coal text-white" data-night={night || undefined}>
      {/* Panorama */}
      <div ref={containerRef} className="sr-pano absolute inset-0" aria-label={`360° view: ${room.name}, ${vp.label}`} role="application" />
      {night && <div aria-hidden className="pointer-events-none absolute inset-0 bg-[#2a1a08]/25 mix-blend-multiply" />}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(16,32,28,0.55)_100%)]"
      />
      {error && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-3 rounded-[5px] bg-ink p-6">
            <p className="font-serif text-[26px]">Tour unavailable</p>
            <p className="text-[14px] text-mist">{error}</p>
            <Link href={backHref} className="inline-block text-[13px] font-semibold text-sand">
              ← Back
            </Link>
          </div>
        </div>
      )}

      {/* Top bar */}
      <header className="absolute inset-x-0 top-0 z-20 flex items-center gap-2.5 bg-coal/95 px-3 py-3 sm:px-6">
        <Link href={backHref} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] hover:bg-ink" aria-label="Back to apartment">
          ←
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold">{tour.title}</p>
          <p className="truncate text-[12px] text-sand">{tour.subtitle} · Illustrative tour</p>
        </div>
        <Toggle label="Lighting" options={["Day", "Night"]} value={night ? 1 : 0} onChange={(v) => setNight(v === 1)} />
        <Toggle
          label="Furnishing"
          options={["Furnished", "Empty"]}
          value={empty ? 1 : 0}
          onChange={(v) => canEmpty && setEmpty(v === 1)}
          disabled={!canEmpty}
          disabledHint="An empty version of this room isn’t available yet."
        />
        {gyroSupported && (
          <IconButton label={gyroOn ? "Stop motion control" : "Look around by moving your phone"} onClick={toggleGyro} pressed={gyroOn}>
            ◎
          </IconButton>
        )}
        <IconButton label="Fullscreen" onClick={toggleFullscreen} className="hidden sm:flex">
          ⤢
        </IconButton>
        <IconButton label={shareMsg || "Share tour"} onClick={share}>
          ↗
        </IconButton>
      </header>

      {/* Current room */}
      <div className="absolute left-3 top-[84px] z-10 rounded-[3px] bg-coal/90 px-4 py-2.5 sm:left-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-sand">
          Virtual tour / {roomIdx + 1} of {tour.rooms.length}
        </p>
        <p className="font-serif text-[30px] leading-tight sm:text-[36px]">{room.name}</p>
        {room.viewpoints.length > 1 && <p className="text-[11px] text-mist">{vp.label}</p>}
      </div>

      {/* Mobile toggles */}
      <div className="absolute right-3 top-[84px] z-10 flex flex-col gap-2 sm:hidden">
        <Toggle className="flex" label="Lighting" options={["Day", "Night"]} value={night ? 1 : 0} onChange={(v) => setNight(v === 1)} />
        <Toggle
          className="flex"
          label="Furnishing"
          options={["Furnished", "Empty"]}
          value={empty ? 1 : 0}
          onChange={(v) => canEmpty && setEmpty(v === 1)}
          disabled={!canEmpty}
          disabledHint="An empty version of this room isn’t available yet."
        />
      </div>

      {/* Same-room viewpoint switch */}
      {room.viewpoints.length > 1 && (
        <div className="absolute bottom-[150px] left-1/2 z-10 flex -translate-x-1/2 gap-1.5 sm:bottom-[160px]">
          {room.viewpoints.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => goTo(v.id, { keepYaw: true })}
              aria-pressed={v.id === vp.id}
              className={`min-h-11 rounded-[5px] px-3 text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors ${
                v.id === vp.id ? "bg-sand text-ink" : "bg-coal/90 text-white hover:bg-ink"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}

      {/* Hint */}
      {hint && !error && (
        <div className="absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-[3px] bg-coal/90 px-3 py-2 text-[11px] font-semibold">
          <span>Drag to look around · Click the arrows to move</span>
          <button type="button" onClick={dismissHint} aria-label="Dismiss hint" className="min-h-8 min-w-8">
            ×
          </button>
        </div>
      )}

      {/* Info tooltip */}
      {info && (
        <div role="dialog" aria-label={info.title} className="absolute left-1/2 top-[120px] z-20 w-[min(360px,90vw)] -translate-x-1/2 rounded-[5px] bg-paper p-4 text-ink shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <p className="font-serif text-[22px]">{info.title}</p>
            <button type="button" onClick={() => setInfo(null)} aria-label="Close" className="min-h-8 min-w-8 text-[16px]">
              ×
            </button>
          </div>
          <p className="mt-1 text-[13px] text-gray">{info.text}</p>
        </div>
      )}

      {/* Minimap */}
      <div className="absolute bottom-[150px] left-3 z-10 hidden w-[222px] space-y-2 rounded-[3px] bg-paper p-3 text-ink md:block lg:bottom-6 lg:left-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">Apartment plan</p>
        <div className="relative aspect-[190/116] bg-white">
          <Image src={tour.minimap} alt="" fill sizes="190px" className="object-contain" />
          {tour.rooms.flatMap((r) =>
            r.viewpoints.map((v) => {
              const on = v.id === vp.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => goTo(v.id)}
                  aria-label={`${r.name} · ${v.label}`}
                  className="absolute -translate-x-1/2 -translate-y-1/2 p-1.5"
                  style={{ left: `${v.map.x}%`, top: `${v.map.y}%` }}
                >
                  {on && (
                    <span
                      aria-hidden
                      className="absolute left-1/2 top-1/2 h-8 w-8 origin-center"
                      style={{
                        transform: `translate(-50%,-50%) rotate(${(yaw * 180) / Math.PI}deg)`,
                        background: "conic-gradient(from -30deg, rgba(49,89,71,0.45) 0deg 60deg, transparent 60deg)",
                        borderRadius: "50%",
                      }}
                    />
                  )}
                  <span className={`relative block rounded-full ${on ? "h-2.5 w-2.5 bg-green ring-2 ring-white" : "h-1.5 w-1.5 bg-gray/70"}`} />
                </button>
              );
            }),
          )}
        </div>
        <p className="text-[10px] font-semibold text-green">
          ● {room.name} · {vp.label.replace(/^\d+ · /, "")}
        </p>
      </div>

      {/* Facts */}
      <aside className="absolute right-3 top-[84px] z-10 hidden w-[248px] rounded-[3px] bg-paper p-4 text-ink md:block lg:right-6">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">Apartment details</p>
          <button
            type="button"
            onClick={() => setFactsOpen((o) => !o)}
            aria-expanded={factsOpen}
            aria-label={factsOpen ? "Collapse apartment details" : "Expand apartment details"}
            className="flex h-8 w-8 items-center justify-center rounded-[3px] bg-coal text-white"
          >
            {factsOpen ? "−" : "+"}
          </button>
        </div>
        {factsOpen && (
          <div className="mt-3 space-y-3">
            <p className="font-serif text-[31px] leading-tight">Apartment {tour.apartmentId}</p>
            <dl className="space-y-1.5 border-y border-line py-3 text-[13px]">
              {tour.facts.map((f) => (
                <div key={f.label} className="flex justify-between gap-2">
                  <dt className="text-gray">{f.label}</dt>
                  <dd className="text-right font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
            <Link
              href={consultationHref}
              className="inline-flex min-h-12 items-center rounded-[5px] bg-sand px-[17px] text-[12px] font-semibold text-ink hover:bg-[#e4c7a3]"
            >
              Book a viewing ↗
            </Link>
          </div>
        )}
      </aside>

      {/* Room switcher */}
      <nav aria-label="Rooms" className="absolute bottom-3 left-1/2 z-10 w-[min(562px,calc(100%-24px))] -translate-x-1/2 rounded-[3px] bg-coal/95 p-2.5 sm:bottom-6">
        <div className="mb-2 flex justify-between text-[10px] font-semibold uppercase tracking-[0.1em]">
          <span className="text-sand">
            {tour.apartmentId} / {String(tour.rooms.length).padStart(2, "0")} spaces
          </span>
          <span>
            {roomIdx + 1} / {tour.rooms.length}
          </span>
        </div>
        <ul className="flex snap-x gap-[3px] overflow-x-auto pb-1 [scrollbar-width:thin]">
          {tour.rooms.map((r) => {
            const on = r.id === room.id;
            return (
              <li key={r.id} className="snap-start">
                <button
                  type="button"
                  onClick={() => goTo(r.viewpoints[0].id)}
                  aria-current={on ? "true" : undefined}
                  className={`flex w-[106px] flex-col items-center gap-1 rounded-[3px] p-[3px] pb-1.5 transition-colors ${
                    on ? "bg-sand text-ink" : "text-white hover:bg-ink"
                  }`}
                >
                  <span className="relative block h-[57px] w-[100px] overflow-hidden rounded-[2px] bg-ink">
                    <Image src={r.thumbnail} alt="" fill sizes="100px" className="object-cover" />
                  </span>
                  <span className="truncate text-[10px] font-semibold">{r.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {windowViewHref && (
        <Link
          href={windowViewHref}
          className="absolute bottom-6 right-6 z-10 hidden min-h-10 items-center rounded-[3px] bg-coal/95 px-4 text-[12px] font-semibold hover:bg-ink lg:inline-flex"
        >
          Window view ↗
        </Link>
      )}

      <style>{`[data-night] .sr-pano .psv-canvas-container{filter:brightness(.62) sepia(.35) saturate(1.15) hue-rotate(-8deg);transition:filter .5s}.sr-pano .psv-canvas-container{transition:filter .5s}`}</style>
    </div>
  );
}

function Toggle({
  label,
  options,
  value,
  onChange,
  disabled,
  disabledHint,
  className = "hidden sm:flex",
}: {
  className?: string;
  label: string;
  options: [string, string];
  value: 0 | 1;
  onChange: (v: 0 | 1) => void;
  disabled?: boolean;
  disabledHint?: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      title={disabled ? disabledHint : undefined}
      className={`relative h-10 w-36 shrink-0 rounded-[3px] bg-coal ring-1 ring-white/15 ${className} ${disabled ? "opacity-50" : ""}`}
    >
      <span
        aria-hidden
        className="absolute top-1 h-8 w-[68px] rounded-[2px] bg-sand transition-transform duration-[180ms]"
        style={{ transform: `translateX(${value ? 72 : 4}px)` }}
      />
      {options.map((o, i) => (
        <button
          key={o}
          type="button"
          role="radio"
          aria-checked={value === i}
          disabled={disabled}
          onClick={() => onChange(i as 0 | 1)}
          className={`relative z-10 flex-1 text-[10px] font-semibold ${value === i ? "text-ink" : "text-white"} disabled:cursor-not-allowed`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
  pressed,
  className = "",
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[5px] text-[16px] transition-colors hover:bg-ink ${
        pressed ? "bg-sand text-ink" : ""
      } ${className}`}
    >
      {children}
    </button>
  );
}
