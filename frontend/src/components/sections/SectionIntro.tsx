import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";

interface SectionIntroProps {
  eyebrow: string;
  title: ReactNode;
  text?: ReactNode;
  tone?: "light" | "dark";
  /** Page-level title (h1, larger) vs section title (h2). */
  page?: boolean;
}

export function SectionIntro({ eyebrow, title, text, tone = "light", page = false }: SectionIntroProps) {
  const Title = page ? "h1" : "h2";
  const dark = tone === "dark";
  return (
    <Reveal className="max-w-[820px] space-y-4">
      <p className={`eyebrow ${dark ? "text-sand" : "text-gray"}`}>{eyebrow}</p>
      <Title className={`${page ? "display" : "h-section"} ${dark ? "text-white" : "text-ink"}`}>{title}</Title>
      {text && <p className={page ? "lead" : `text-[16px] leading-relaxed ${dark ? "text-mist" : "text-gray"}`}>{text}</p>}
    </Reveal>
  );
}
