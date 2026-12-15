import Image from "next/image";
import { ArticleCard } from "@/components/sections/ArticleCard";
import { ConsultationCallout } from "@/components/sections/ConsultationCallout";
import { Hero } from "@/components/sections/Hero";
import { KeyFigures } from "@/components/sections/KeyFigures";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { articles } from "@/lib/data/journal";
import { featuredProjectSlugs, projects } from "@/lib/data/projects";
import { asset } from "@/lib/asset";

export default function HomePage() {
  const featured = featuredProjectSlugs.map((s) => projects.find((p) => p.slug === s)!);

  return (
    <>
      <Hero
        image={asset("/images/central.jpg")}
        imageAlt="Central Towers residential towers in Baku"
        eyebrow="01 / Residential development"
        title={
          <>
            Built around
            <br />
            life.
          </>
        }
        text="Thoughtfully planned homes and neighborhoods in Baku, Azerbaijan."
        action={
          <ButtonLink href="/projects" variant="light">
            Explore our projects
          </ButtonLink>
        }
        caption="01 / Central Towers"
      />

      <section className="container-sr space-y-6 py-[65px]">
        <SectionIntro
          eyebrow="02 / The portfolio"
          title="Places to call home."
          text="Discover SR Development’s residential projects across Baku."
        />
        <div className="grid gap-[22px] pt-2 md:grid-cols-2">
          {featured.map((p, i) => (
            <ProjectCard key={p.slug} project={p} delay={i * 120} />
          ))}
        </div>
        <ButtonLink href="/projects" variant="outline">
          View all projects
        </ButtonLink>
      </section>

      <section className="bg-coal text-white">
        <div className="container-sr grid items-center gap-9 py-[65px] md:grid-cols-2">
          <Reveal variant="image" className="relative aspect-[552/370] overflow-hidden">
            <Image src={asset("/images/building.jpg")} alt="Oscar building facade" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </Reveal>
          <div className="space-y-4">
            <SectionIntro
              tone="dark"
              eyebrow="03 / The Oscar explorer"
              title="Find your floor."
              text="Select a level on the Oscar facade, explore its plan and compare apartments."
            />
            <Reveal delay={150}>
              <ButtonLink href="/projects/oscar/explorer" variant="light">
                Open the building explorer
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="container-sr space-y-6 py-[65px]">
        <SectionIntro
          eyebrow="04 / About SR"
          title="From design to construction."
          text="We’re a real estate development and construction company based in Azerbaijan."
        />
        <KeyFigures
          stats={[
            { value: String(projects.length).padStart(2, "0"), label: "Projects in portfolio" },
            { value: "09", label: "Storeys at Oscar" },
            { value: "64", label: "Homes at Oscar" },
          ]}
        />
        <ButtonLink href="/about" variant="outline">
          Get to know SR
        </ButtonLink>
      </section>

      <section className="bg-cream">
        <div className="container-sr space-y-6 py-[65px]">
          <SectionIntro eyebrow="05 / The journal" title="Ideas for better living." />
          <div className="grid gap-[22px] md:grid-cols-2">
            {articles.slice(0, 2).map((a, i) => (
              <ArticleCard key={a.slug} article={a} delay={i * 120} />
            ))}
          </div>
          <ButtonLink href="/journal" variant="outline">
            Read the journal
          </ButtonLink>
        </div>
      </section>

      <ConsultationCallout title="Let’s talk about your next home." />
    </>
  );
}
