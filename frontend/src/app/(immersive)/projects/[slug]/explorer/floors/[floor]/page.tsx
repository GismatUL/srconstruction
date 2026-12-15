import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExplorerShell } from "@/components/explorer/ExplorerShell";
import { FloorPlanExplorer } from "@/components/explorer/FloorPlanExplorer";
import { apartmentsOnFloor, FLOOR_PLAN, floorPlanTourPins, floors, getFloor, pad2 } from "@/lib/data/oscar";
import { getProject, projects } from "@/lib/data/projects";

type Params = Promise<{ slug: string; floor: string }>;

export function generateStaticParams() {
  return projects
    .filter((p) => p.explorer)
    .flatMap((p) => floors.map((f) => ({ slug: p.slug, floor: String(f.number) })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, floor } = await params;
  const project = getProject(slug);
  return project ? { title: `${project.name} · Floor ${pad2(Number(floor))}` } : {};
}

export default async function FloorPage({ params }: { params: Params }) {
  const { slug, floor: floorParam } = await params;
  const project = getProject(slug);
  const floor = getFloor(Number(floorParam));
  if (!project?.explorer || !floor) notFound();

  const units = apartmentsOnFloor(floor.number);
  const tourUnit = units.find((u) => u.tourId);
  const base = `/projects/${project.slug}/explorer`;

  return (
    <ExplorerShell
      projectSlug={project.slug}
      projectName={project.name}
      step={2}
      back={{ href: base, label: "Building view" }}
      meta={`${project.name} / Block A   •   02 / 03`}
      title={`Floor ${pad2(floor.number)}`}
      text="Select an apartment on the plan or in the list."
      stepHrefs={{ building: base, floor: `${base}/floors/${floor.number}` }}
    >
      <FloorPlanExplorer
        floorLabel={`Floor ${pad2(floor.number)}`}
        projectName={project.name}
        plan={floor.plan}
        planWidth={FLOOR_PLAN.width}
        planHeight={FLOOR_PLAN.height}
        units={units}
        apartmentHref={`${base}/apartments`}
        tourPins={tourUnit ? { href: `/projects/${project.slug}/tour`, pins: floorPlanTourPins } : undefined}
      />
    </ExplorerShell>
  );
}
