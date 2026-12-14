import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

export function ConsultationCallout({ title, project }: { title: string; project?: string }) {
  const href = project ? `/consultation?project=${encodeURIComponent(project)}` : "/consultation";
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
