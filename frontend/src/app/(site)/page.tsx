import Image from "next/image";
import Link from "next/link";
import { ArticleCard } from "@/components/sections/ArticleCard";
import { ConsultationCallout } from "@/components/sections/ConsultationCallout";
import { Hero } from "@/components/sections/Hero";
import { KeyFigures } from "@/components/sections/KeyFigures";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { articles, categoryLabels, formatDate } from "@/lib/data/journal";
import { featuredProjectSlugs, projects } from "@/lib/data/projects";
import { asset } from "@/lib/asset";

const explorerSteps = [
  { title: "Choose a level", text: "Pick a floor directly on the Oscar facade." },
  { title: "Open the plan", text: "See how the apartments sit on that floor." },
  { title: "Compare apartments", text: "Check area, rooms and availability for each one." },
];

export default function HomePage() {
  const featured = featuredProjectSlugs.map((s) => projects.find((p) => p.slug === s)!);
  const others = projects.filter((p) => !featuredProjectSlugs.includes(p.slug));
  const leadArticle = articles.find((a) => a.category === "project-stories") ?? articles[0];
  const moreArticles = articles.filter((a) => a.slug !== leadArticle.slug).slice(0, 3);

  return (
    <>
      <Hero
        tall
        image={asset("/images/central.jpg")}
        imageAlt="Central Towers residential towers in Baku"
        focus="50% 35%"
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
          <>
            <ButtonLink href="/projects" variant="light">
              Explore our projects
            </ButtonLink>
            <ButtonLink href="/consultation" variant="dark-outline">
              Request a consultation
            </ButtonLink>
          </>
        }
        caption="01 / Central Towers"
      />

      {/* 02 — Portfolio: one portrait and one landscape card, then the rest of the portfolio as a list */}
      <section className="container-sr py-20 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionIntro
            eyebrow="02 / The portfolio"
            title="Places to call home."
            text="Discover SR Development’s residential projects across Baku."
          />
          <ButtonLink href="/projects" variant="outline">
            View all projects
          </ButtonLink>
        </div>

        <div className="grid gap-x-[22px] gap-y-12 pt-12 md:grid-cols-12 lg:pt-16">
          {featured.map((p, i) => (
            <ProjectCard
              key={p.slug}
              project={p}
              delay={i * 120}
              className={i % 2 === 0 ? "md:col-span-5" : "md:col-span-7 md:mt-24"}
              imageAspect={i % 2 === 0 ? "aspect-[4/5]" : "aspect-[4/3]"}
              sizes={i % 2 === 0 ? "(min-width: 768px) 42vw, 100vw" : "(min-width: 768px) 58vw, 100vw"}
            />
          ))}
        </div>

        {others.length > 0 && (
          <div className="pt-16 lg:pt-20">
            <p className="eyebrow border-b border-line pb-4 text-gray">Also in the portfolio</p>
            <ul className="grid gap-x-[22px] md:grid-cols-2">
              {others.map((p, i) => (
                <Reveal as="li" key={p.slug} delay={i * 90} className="group relative flex items-center gap-5 border-b border-line py-5">
                  <div className="relative aspect-[4/3] w-[128px] shrink-0 overflow-hidden bg-cream sm:w-[168px]">
                    <Image
                      src={p.cardImage}
                      alt=""
                      fill
                      sizes="168px"
                      className="object-cover transition-transform duration-[900ms] ease-[var(--ease-sr)] group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <p className="eyebrow text-gray">{p.district}</p>
                    <h3 className="font-serif text-[24px] leading-tight sm:text-[28px]">
                      <Link href={`/projects/${p.slug}`} className="after:absolute after:inset-0">
                        {p.name} <span aria-hidden>↗</span>
                      </Link>
                    </h3>
                    <p className="text-[14px] text-gray">{p.summary}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* 03 — Building explorer */}
      <section className="bg-coal text-white">
        <div className="container-sr grid items-center gap-x-[22px] gap-y-10 py-20 md:grid-cols-12 lg:py-28">
          <div className="md:col-span-7">
            <Reveal variant="image" className="relative aspect-[4/3] overflow-hidden">
              <Image
                src={asset("/images/building.jpg")}
                alt="Oscar building facade"
                fill
                sizes="(min-width: 768px) 58vw, 100vw"
                className="object-cover"
              />
            </Reveal>
            <p className="eyebrow pt-3 text-mist/70">Oscar / Bakıxanov, Baku</p>
          </div>

          <div className="space-y-8 md:col-span-5 lg:pl-10">
            <SectionIntro
              tone="dark"
              eyebrow="03 / The Oscar explorer"
              title="Find your floor."
              text="Select a level on the Oscar facade, explore its plan and compare apartments."
            />
            <ol className="border-t border-rule-dark">
              {explorerSteps.map((step, i) => (
                <Reveal as="li" key={step.title} delay={i * 90} className="flex gap-5 border-b border-rule-dark py-4">
                  <span aria-hidden className="w-7 shrink-0 font-serif text-[20px] leading-none text-sand">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="space-y-1">
                    <span className="block text-[15px] font-semibold">{step.title}</span>
                    <span className="block text-[14px] leading-relaxed text-mist">{step.text}</span>
                  </span>
                </Reveal>
              ))}
            </ol>
            <Reveal delay={150} className="flex flex-wrap gap-3">
              <ButtonLink href="/projects/oscar/explorer" variant="light">
                Open the building explorer
              </ButtonLink>
              <ButtonLink href="/projects/oscar/tour" variant="dark-outline">
                Take the 360° tour
              </ButtonLink>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 04 — About */}
      <section className="container-sr grid items-center gap-x-[22px] gap-y-12 py-20 md:grid-cols-12 lg:py-28">
        <div className="space-y-10 md:col-span-6">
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
        </div>
        <div className="md:col-span-5 md:col-start-8">
          <Reveal variant="image" className="relative aspect-[4/5] overflow-hidden bg-cream">
            <Image
              src={asset("/images/ahmadli.jpg")}
              alt="Ahmadli Park residential complex in Khatai, Baku"
              fill
              sizes="(min-width: 768px) 42vw, 100vw"
              className="object-cover"
            />
          </Reveal>
          <p className="eyebrow pt-3 text-gray">Ahmadli Park / Khatai, Baku</p>
        </div>
      </section>

      {/* 05 — Journal: one lead story and a short list */}
      <section className="bg-cream">
        <div className="container-sr py-20 lg:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionIntro eyebrow="05 / The journal" title="Ideas for better living." />
            <ButtonLink href="/journal" variant="outline">
              Read the journal
            </ButtonLink>
          </div>

          <div className="grid gap-x-[22px] gap-y-10 pt-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ArticleCard article={leadArticle} imageAspect="aspect-[16/10]" />
            </div>
            <ul className="border-t border-line lg:col-span-5 lg:pl-10">
              {moreArticles.map((a, i) => (
                <Reveal as="li" key={a.slug} delay={i * 90} className="group relative flex items-center gap-5 border-b border-line py-5">
                  <div className="relative aspect-[4/3] w-[112px] shrink-0 overflow-hidden bg-paper sm:w-[136px]">
                    <Image
                      src={a.image}
                      alt=""
                      fill
                      sizes="136px"
                      className="object-cover transition-transform duration-[900ms] ease-[var(--ease-sr)] group-hover:scale-[1.05]"
                    />
                  </div>
                  <div className="min-w-0 space-y-1.5">
                    <p className="eyebrow text-gray">
                      {categoryLabels[a.category]} &nbsp;/&nbsp; {formatDate(a.date)}
                    </p>
                    <h3 className="font-serif text-[21px] leading-snug sm:text-[24px]">
                      <Link href={`/journal/${a.slug}`} className="after:absolute after:inset-0">
                        {a.title}
                      </Link>
                    </h3>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <ConsultationCallout title="Let’s talk about your next home." image={asset("/images/central2.jpg")} />
    </>
  );
}
