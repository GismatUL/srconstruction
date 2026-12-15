import type { Metadata } from "next";
import { ConsultationCallout } from "@/components/sections/ConsultationCallout";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { projects } from "@/lib/data/projects";
import { ProjectIndex } from "./ProjectIndex";

export const metadata: Metadata = {
  title: "Projects",
  description: "Residential developments by SR Development across Baku.",
};

export default function ProjectsPage() {
  return (
    <>
      <section className="container-sr space-y-6 py-[65px]">
        <SectionIntro
          page
          eyebrow="01 / The portfolio"
          title="Our projects"
          text="Four residential developments, each with a different place in the life of Baku."
        />
        <ProjectIndex projects={projects} />
        <p className="text-[13px] text-gray">Completion and availability are confirmed by the sales team.</p>
      </section>
      <ConsultationCallout title="Find the right address." />
    </>
  );
}
