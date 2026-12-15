"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { FilterBar } from "@/components/ui/FilterBar";
import { Reveal } from "@/components/ui/Reveal";
import type { GalleryImage } from "@/lib/types";
import { useQuery } from "@/lib/useQuery";

interface Props {
  images: GalleryImage[];
  projects: { slug: string; name: string; district: string }[];
}

export function GalleryGrid({ images, projects }: Props) {
  const [filter, setFilter] = useState("all");
  const query = useQuery();
  // ?project=oscar pre-filters (links from project pages)
  useEffect(() => {
    const p = query?.get("project");
    if (p && projects.some((x) => x.slug === p)) setFilter(p);
  }, [query, projects]);
  const [open, setOpen] = useState<number | null>(null);
  const [origin, setOrigin] = useState<DOMRect | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);

  const list = filter === "all" ? images : images.filter((i) => i.project === filter);
  const nameOf = (slug: string) => projects.find((p) => p.slug === slug);

  const close = useCallback(() => {
    setOpen(null);
    lastTrigger.current?.focus();
  }, []);

  const step = useCallback(
    (d: number) => setOpen((i) => (i === null ? i : (i + d + list.length) % list.length)),
    [list.length],
  );

  useEffect(() => {
    if (open === null) return;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  const current = open !== null ? list[open] : null;

  // Grow the lightbox image out of the clicked thumbnail.
  const growFrom = origin
    ? {
        "--from-x": `${origin.left + origin.width / 2 - window.innerWidth / 2}px`,
        "--from-y": `${origin.top + origin.height / 2 - window.innerHeight / 2}px`,
        "--from-s": `${Math.min(origin.width / window.innerWidth, 1)}`,
      }
    : {};

  return (
    <>
      <FilterBar
        label="Filter images by project"
        options={[{ value: "all", label: "All projects" }, ...projects.map((p) => ({ value: p.slug, label: p.name }))]}
        value={filter}
        onChange={setFilter}
      />
      <ul aria-live="polite" className="grid gap-x-[22px] gap-y-8 pt-2 md:grid-cols-2">
        {list.map((img, i) => {
          const p = nameOf(img.project);
          return (
            <Reveal as="li" key={img.src} delay={(i % 2) * 110} className="space-y-3">
              <button
                type="button"
                className="group relative block aspect-[559/398] w-full overflow-hidden bg-cream"
                onClick={(e) => {
                  lastTrigger.current = e.currentTarget;
                  setOrigin(e.currentTarget.getBoundingClientRect());
                  setOpen(i);
                }}
                aria-label={`Open image: ${img.alt}`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
                />
              </button>
              <p className="eyebrow text-gray">{img.caption ?? `${p?.name} · ${p?.district}`}</p>
            </Reveal>
          );
        })}
      </ul>

      {current && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          className="fixed inset-0 z-50 flex flex-col bg-coal/95 text-white"
          onClick={(e) => e.target === e.currentTarget && close()}
        >
          <div className="flex items-center justify-between px-5 py-4 text-[13px] font-semibold">
            <span>
              {(open ?? 0) + 1} / {list.length}
            </span>
            <button ref={closeRef} type="button" onClick={close} className="min-h-11 px-2">
              Close <span aria-hidden>×</span>
            </button>
          </div>
          <div className="relative flex-1" onClick={(e) => e.target === e.currentTarget && close()}>
            <div
              key={current.src}
              className="absolute inset-4 sm:inset-10"
              style={{ ...growFrom, animation: "lightbox-grow 0.45s var(--ease-sr) both" } as CSSProperties}
            >
              <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
            </div>
            <button
              type="button"
              onClick={() => step(-1)}
              className="absolute left-3 top-1/2 min-h-11 min-w-11 -translate-y-1/2 rounded-full bg-ink/80 text-[18px] hover:bg-green"
              aria-label="Previous image"
            >
              ←
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              className="absolute right-3 top-1/2 min-h-11 min-w-11 -translate-y-1/2 rounded-full bg-ink/80 text-[18px] hover:bg-green"
              aria-label="Next image"
            >
              →
            </button>
          </div>
          <p className="eyebrow px-5 py-4 text-sand">{current.caption ?? current.alt}</p>
          <style>{`@keyframes lightbox-grow{from{opacity:.4;transform:translate(var(--from-x,0),var(--from-y,0)) scale(var(--from-s,.6))}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){[style*="lightbox-grow"]{animation:none!important}}`}</style>
        </div>
      )}
    </>
  );
}
