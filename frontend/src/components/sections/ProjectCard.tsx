import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/types";
import { StatusBadge, TourBadge } from "@/components/ui/Badges";
import { Reveal } from "@/components/ui/Reveal";

interface ProjectCardProps {
  project: Project;
  showStatus?: boolean;
  delay?: number;
  imageAspect?: string;
  className?: string;
  sizes?: string;
}

export function ProjectCard({ project, showStatus = false, delay = 0, imageAspect = "aspect-[559/386]",
  className = "",
  sizes = "(min-width: 768px) 50vw, 100vw",
}: ProjectCardProps) {
  const tourHref = project.tourId ? `/projects/${project.slug}/tour` : undefined;
  return (
    <Reveal delay={delay} className={`group relative flex flex-col gap-[11px] border-b border-line pb-5 ${className}`}>
      <div className={`relative overflow-hidden bg-cream ${imageAspect}`}>
        <Image
          src={project.cardImage}
          alt={`${project.name}, ${project.district}`}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[900ms] ease-[var(--ease-sr)] group-hover:scale-[1.04]"
        />
        <span className="absolute bottom-4 left-4 translate-y-2 rounded-[3px] bg-paper px-3 py-2 text-[12px] font-semibold opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          View project ↗
        </span>
      </div>
      {(showStatus || tourHref) && (
        <div className="relative z-10 flex flex-wrap gap-2">
          {showStatus && <StatusBadge status={project.status} />}
          {tourHref && <TourBadge href={tourHref} />}
        </div>
      )}
      <p className="eyebrow text-gray">{project.district}</p>
      <h3 className="font-serif text-[30px] leading-tight sm:text-[38px]">
        <Link href={`/projects/${project.slug}`} className="after:absolute after:inset-0">
          {project.name} <span aria-hidden>↗</span>
        </Link>
      </h3>
      <p className="text-[14px] text-gray">{project.summary}</p>
    </Reveal>
  );
}
