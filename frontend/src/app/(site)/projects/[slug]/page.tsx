import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ConsultationCallout } from "@/components/sections/ConsultationCallout";
import { Hero } from "@/components/sections/Hero";
import { KeyFigures } from "@/components/sections/KeyFigures";
import { LocationSection } from "@/components/sections/LocationSection";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { StatusBadge, TourBadge } from "@/components/ui/Badges";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { explorerStats, getExplorer } from "@/lib/data/explorer";
import { getProject, projects } from "@/lib/data/projects";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};
  return {
    title: project.name,
    description: project.summary,
    openGraph: { images: [project.heroImage] },
  };
}

export default async function ProjectPage({ params }: { params: Params }) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const explorer = project.explorer ? getExplorer(project.slug) : undefined;
  const stats = explorer ? explorerStats(explorer) : undefined;
  const tourHref = project.tourId ? `/projects/${project.slug}/tour` : undefined;
  let n = 1;
  const num = () => String(n++).padStart(2, "0");

  return (
    <>
      <Hero
        image={project.heroImage}
        imageAlt={`${project.name}, ${project.district}`}
        eyebrow={`Projects / ${project.district}`}
        title={project.name}
        text={project.summary}
        caption={`${project.name} / Project overview`}
        action={
          project.explorer ? (
            <ButtonLink href={`/projects/${project.slug}/explorer`} variant="light">
              Explore apartments
            </ButtonLink>
          ) : (
            <ButtonLink href={`/consultation?project=${encodeURIComponent(project.name)}`} variant="light">
              Ask about this project
            </ButtonLink>
          )
        }
      />

      <section className="container-sr space-y-6 py-[65px]">
        <SectionIntro eyebrow={`${num()} / Project overview`} title={project.overviewTitle} text={project.summary} />
        <KeyFigures stats={project.stats} />
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={project.status} />
          {tourHref && <TourBadge href={tourHref} />}
        </div>
      </section>

      {explorer && stats && (
        <section className="bg-coal text-white">
          <div className="container-sr grid items-center gap-7 py-[65px] md:grid-cols-2">
            <Reveal variant="image" className="relative aspect-[556/384] overflow-hidden">
              <Image src={explorer.facade.src} alt={`${project.name} facade`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
            </Reveal>
            <div className="space-y-4">
              <SectionIntro
                tone="dark"
                eyebrow={`${num()} / Interactive explorer`}
                title="From facade to floor plan."
                text="Choose a floor directly on the building. Then select a home to see its plan and specifications."
              />
              <Reveal delay={100}>
                <p className="text-[13px] font-semibold text-mist">
                  {stats.blocks > 1 ? `${stats.blocks} blocks · ` : ""}
                  {stats.floors} floors · {stats.apartments} apartments ·{" "}
                  <span className="text-sand">{stats.available > 0 ? `${stats.available} available` : "sold out"}</span>
                </p>
              </Reveal>
              <Reveal delay={150}>
                <ButtonLink href={`/projects/${project.slug}/explorer`} variant="light">
                  Choose a floor
                </ButtonLink>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      <section className="container-sr space-y-6 py-[65px]">
        <SectionIntro eyebrow={`${num()} / Amenities & architecture`} title="Made for everyday living." />
        <div className="grid gap-7 md:grid-cols-2">
          {project.features.map((f, i) => (
            <div key={f.title} className="space-y-4">
              <Reveal variant="image" delay={i * 120} className="relative aspect-[556/338] overflow-hidden">
                <Image src={f.image} alt={f.title} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </Reveal>
              <Reveal delay={i * 120 + 100} className="space-y-2">
                <h3 className="font-serif text-[26px]">{f.title}</h3>
                <p className="text-[14px] text-gray">{f.text}</p>
              </Reveal>
            </div>
          ))}
        </div>
        <ButtonLink href={`/gallery?project=${project.slug}`} variant="outline">
          Explore the gallery
        </ButtonLink>
      </section>

      {project.location && (
        <LocationSection title={project.location.title} detail={project.location.detail} mapsQuery={project.location.mapsQuery} />
      )}

      <ConsultationCallout title={project.consultationTitle} project={project.name} />
    </>
  );
}
