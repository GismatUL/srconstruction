import type { Metadata } from "next";
import Image from "next/image";
import { ConsultationCallout } from "@/components/sections/ConsultationCallout";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { Reveal } from "@/components/ui/Reveal";
import { asset } from "@/lib/asset";

export const metadata: Metadata = {
  title: "About",
  description: "SR Development designs and builds residential projects in Azerbaijan.",
};

const principles = [
  { label: "01 / Mission", title: "Build for daily life.", text: "Plan homes around the needs of the people who use them." },
  {
    label: "02 / Vision",
    title: "Think beyond the building.",
    text: "Consider how each development connects to its wider neighborhood.",
  },
  {
    label: "03 / Values",
    title: "Take responsibility for the details.",
    text: "Coordinate design, materials and construction from concept to delivery.",
  },
];

const milestones = [
  { year: "2017", project: "Teras Park", text: "Construction began in Bakıxanov." },
  { year: "2021", project: "Teras Park", text: "The development was commissioned." },
  { year: "2023", project: "Ahmadli Park", text: "The development was commissioned." },
];

export default function AboutPage() {
  return (
    <>
      <section className="container-sr space-y-6 py-[65px]">
        <SectionIntro
          page
          eyebrow="01 / The company"
          title="About SR Development"
          text="We develop and build residential projects in Azerbaijan, from the initial design concept through construction."
        />
        <Reveal variant="image" className="relative aspect-[1140/490] overflow-hidden">
          <Image src={asset("/images/studio.jpg")} alt="SR Development team at work" fill priority sizes="100vw" className="object-cover" />
        </Reveal>
      </section>

      <section className="bg-cream">
        <div className="container-sr space-y-6 py-[65px]">
          <SectionIntro eyebrow="02 / Our approach" title="How we build." />
          <div className="grid gap-6 md:grid-cols-3">
            {principles.map((p, i) => (
              <Reveal key={p.label} delay={i * 110} className="space-y-4">
                <p className="eyebrow text-gray">{p.label}</p>
                <h3 className="font-serif text-[29px] leading-tight">{p.title}</h3>
                <p className="text-[15px] text-gray">{p.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-sr space-y-6 py-[65px]">
        <SectionIntro eyebrow="03 / Portfolio milestones" title="From plan to place." />
        <ol className="relative">
          {milestones.map((m, i) => (
            <Reveal as="li" key={`${m.year}-${m.text}`} delay={i * 120} className="relative space-y-2 border-t border-line py-5 pl-6">
              <span aria-hidden className="absolute left-0 top-7 h-2 w-2 rounded-full bg-sand" />
              <h3 className="font-serif text-[26px]">
                {m.year} &nbsp; / &nbsp; {m.project}
              </h3>
              <p className="text-[14px] text-gray">{m.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <ConsultationCallout title="Get to know our projects." />
    </>
  );
}
