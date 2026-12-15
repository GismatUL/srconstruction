import type { Metadata } from "next";
import { SalesDetails } from "@/components/sections/SalesDetails";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { Reveal } from "@/components/ui/Reveal";
import { ConsultationForm } from "./ConsultationForm";

export const metadata: Metadata = {
  title: "Request a consultation",
  description: "Tell us how to reach you and what you’re looking for.",
};

export default function ConsultationPage() {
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
          <ConsultationForm />
        </Reveal>
      </div>
    </section>
  );
}
