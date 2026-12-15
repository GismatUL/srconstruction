import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TourLoader } from "./TourLoader";
import { getProject, projects } from "@/lib/data/projects";
import { getTour, getWindowView } from "@/lib/data/tour";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return projects.filter((p) => p.tourId).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const project = getProject((await params).slug);
  const tour = project?.tourId ? getTour(project.tourId) : undefined;
  return tour ? { title: `${tour.title} · 360° tour`, description: `${tour.subtitle}. Illustrative 360° tour.` } : {};
}

export default async function TourPage({ params }: { params: Params }) {
  const project = getProject((await params).slug);
  const tour = project?.tourId ? getTour(project.tourId) : undefined;
  if (!project || !tour) notFound();

  const apartmentHref = project.explorer
    ? `/projects/${project.slug}/explorer/apartments/${tour.apartmentId}`
    : `/projects/${project.slug}`;

  return (
    <TourLoader
      tour={tour}
      backHref={apartmentHref}
      consultationHref={`/consultation?project=${encodeURIComponent(project.name)}&apartment=${tour.apartmentId}`}
      windowViewHref={getWindowView(project.slug) ? `/projects/${project.slug}/window-view?floor=6` : undefined}
    />
  );
}
