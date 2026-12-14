import type { Metadata } from "next";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { gallery } from "@/lib/data/gallery";
import { projects } from "@/lib/data/projects";
import { GalleryGrid } from "./GalleryGrid";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Exteriors, courtyards and perspectives from the SR Development portfolio.",
};

export default async function GalleryPage({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  const { project } = await searchParams;
  const initial = projects.some((p) => p.slug === project) ? project! : "all";

  return (
    <section className="container-sr space-y-6 py-[65px]">
      <SectionIntro
        page
        eyebrow="01 / Image gallery"
        title="Architecture in view."
        text="Exteriors, courtyards and perspectives from the SR Development portfolio."
      />
      <GalleryGrid
        images={gallery}
        projects={projects.map((p) => ({ slug: p.slug, name: p.name, district: p.district }))}
        initial={initial}
      />
    </section>
  );
}
