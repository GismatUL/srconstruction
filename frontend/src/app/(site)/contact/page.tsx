import type { Metadata } from "next";
import { InquiryForm } from "@/components/sections/InquiryForm";
import { LocationSection } from "@/components/sections/LocationSection";
import { SalesDetails } from "@/components/sections/SalesDetails";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Contact",
  description: "Talk to the SR Development team about a project, a home or a site visit.",
};

export default function ContactPage() {
  return (
    <>
      <section className="container-sr space-y-8 py-[65px]">
        <SectionIntro page eyebrow="01 / Contact" title="Let’s talk." text="Talk to our team about a project, a home or a site visit." />
        <div className="grid gap-[34px] md:grid-cols-2">
          <Reveal>
            <SalesDetails extended />
          </Reveal>
          <Reveal delay={120}>
            <InquiryForm source="contact" submitLabel="Send message" />
          </Reveal>
        </div>
      </section>
      <LocationSection
        title="Visit us in Baku."
        detail="Sales office · Balababa Məcidov Street, Yasamal, Baku"
        mapsQuery="Balababa Məcidov Street, Yasamal, Baku"
      />
    </>
  );
}
