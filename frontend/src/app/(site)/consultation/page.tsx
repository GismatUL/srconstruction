import type { Metadata } from "next";
import { InquiryForm } from "@/components/sections/InquiryForm";
import { SalesDetails } from "@/components/sections/SalesDetails";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { Reveal } from "@/components/ui/Reveal";
import { inquiryTopics } from "@/lib/data/site";

export const metadata: Metadata = {
  title: "Request a consultation",
  description: "Tell us how to reach you and what you’re looking for.",
};

type Search = Promise<{ project?: string; apartment?: string }>;

export default async function ConsultationPage({ searchParams }: { searchParams: Search }) {
  const { project, apartment } = await searchParams;
  const topic = inquiryTopics.find((t) => t.toLowerCase() === project?.toLowerCase());
  const unit = apartment && /^[A-Za-z]\d{1,3}$/.test(apartment) ? apartment.toUpperCase() : undefined;

  return (
    <section className="container-sr space-y-8 py-[65px]">
      <SectionIntro
        page
        eyebrow="01 / Project inquiry"
        title="Request a consultation"
        text="Tell us how to reach you and what you’re looking for."
      />
      <div className="grid gap-[34px] md:grid-cols-2">
        <Reveal>
          <SalesDetails />
        </Reveal>
        <Reveal delay={120}>
          <InquiryForm source="consultation" defaultTopic={topic} apartment={unit} submitLabel="Request a callback" />
        </Reveal>
      </div>
    </section>
  );
}
