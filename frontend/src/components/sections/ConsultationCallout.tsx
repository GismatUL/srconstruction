import Image from "next/image";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { site } from "@/lib/data/site";

interface ConsultationCalloutProps {
  title: string;
  project?: string;
  /** Photo background: turns the callout into a dark, full-bleed closing band. */
  image?: string;
}

export function ConsultationCallout({ title, project, image }: ConsultationCalloutProps) {
  const href = project ? `/consultation?project=${encodeURIComponent(project)}` : "/consultation";

  if (image) {
    return (
      <section className="relative isolate overflow-hidden bg-coal text-white">
        <Image src={image} alt="" fill sizes="100vw" className="-z-20 object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-coal/80" />
        <Reveal className="container-sr space-y-6 py-24 lg:py-32">
          <p className="eyebrow text-sand">SR / Sales &amp; consultation</p>
          <h2 className="max-w-[900px] font-serif text-[40px] leading-[1.05] sm:text-[58px] lg:text-[72px]">{title}</h2>
          <p className="max-w-[520px] text-[16px] leading-relaxed text-mist">
            Speak to the sales team about availability, plans and site visits.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <ButtonLink href={href} variant="light">
              Request a consultation
            </ButtonLink>
            <a href={site.phoneHref} className={buttonClass("dark-outline")}>
              Call {site.phoneShort}
            </a>
          </div>
        </Reveal>
      </section>
    );
  }

  return (
    <section className="bg-cream">
      <Reveal className="container-sr space-y-[17px] py-[68px]">
        <p className="eyebrow text-gray">SR / Sales &amp; consultation</p>
        <h2 className="max-w-[900px] font-serif text-[38px] leading-[1.08] sm:text-[54px]">{title}</h2>
        <div className="pt-1">
          <ButtonLink href={href}>Request a consultation</ButtonLink>
        </div>
      </Reveal>
    </section>
  );
}
