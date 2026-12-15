import type { Metadata } from "next";
import { SectionIntro } from "@/components/sections/SectionIntro";
import { articles } from "@/lib/data/journal";
import { JournalIndex } from "./JournalIndex";

export const metadata: Metadata = {
  title: "Journal",
  description: "Guides to buying a home, stories from our projects, and a closer look at how buildings work.",
};

export default function JournalPage() {
  return (
    <section className="container-sr space-y-6 py-[65px]">
      <SectionIntro
        page
        eyebrow="01 / Useful information"
        title="The journal"
        text="Guides to buying a home, stories from our projects, and a closer look at how buildings work."
      />
      <JournalIndex articles={articles} />
    </section>
  );
}
