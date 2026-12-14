import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExplorerShell } from "@/components/explorer/ExplorerShell";
import { FacadeSelector } from "@/components/explorer/FacadeSelector";
import { apartments, ELEVATION, floors } from "@/lib/data/oscar";
import { getProject, projects } from "@/lib/data/projects";
import { getWindowView } from "@/lib/data/tour";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return projects.filter((p) => p.explorer).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: `${project.name} · Choose a floor` } : {};
}

export default async function ExplorerPage({ params }: { params: Params }) {
  const project = getProject((await params).slug);
  if (!project?.explorer) notFound();

  return (
    <ExplorerShell
      projectSlug={project.slug}
      projectName={project.name}
      step={1}
      back={{ href: `/projects/${project.slug}`, label: `${project.name} project` }}
      meta={`${project.name} / Block A   •   01 / 03`}
      title="Choose a floor"
      text="Select a floor on the facade or use the floor controls."
      stepHrefs={{ building: `/projects/${project.slug}/explorer` }}
    >
      <FacadeSelector
        projectSlug={project.slug}
        image={ELEVATION.image}
        width={ELEVATION.width}
        height={ELEVATION.height}
        floors={floors}
        storeys={Number(project.stats.find((s) => s.label === "Storeys")?.value ?? floors.length)}
        totalApartments={apartments.length}
        hasWindowView={!!getWindowView(project.slug)}
        initialFloor={6}
      />
    </ExplorerShell>
  );
}
