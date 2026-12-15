import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DrawingPanel, ExplorerShell } from "@/components/explorer/ExplorerShell";
import { availabilityLabel } from "@/components/ui/Badges";
import { apartmentsOnFloor, floorPlanTourPins, floors, getFloor, pad2 } from "@/lib/data/oscar";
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
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_292px]">
        <DrawingPanel
          label={`Floor ${pad2(floor.number)} / Plan`}
          project={project.name}
          caption={
            <>
              <span>Select a unit or use the apartment list.</span>
              {tourUnit && <span className="font-semibold">360° pins open the illustrative tour.</span>}
            </>
          }
        >
          <div className="relative aspect-[840/358] w-full bg-white">
            <Image
              src={floor.plan}
              alt={`Floor ${pad2(floor.number)} plan, Block A`}
              fill
              sizes="(min-width: 1024px) 840px, 100vw"
              className="object-contain"
            />
            {tourUnit &&
              floorPlanTourPins.map((pin) => (
                <Link
                  key={pin.room}
                  href={`/projects/${project.slug}/tour?room=${pin.room}`}
                  className="group absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
                  style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  aria-label={`View ${pin.label} in 360°`}
                >
                  <span aria-hidden className="pulse-ring absolute inset-0 rounded-full bg-ink/40" />
                  <span aria-hidden className="relative flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-white">
                    +
                  </span>
                  <span className="pointer-events-none absolute bottom-full mb-1 whitespace-nowrap rounded-[3px] bg-ink px-2 py-1 text-[11px] font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    View in 360°
                  </span>
                </Link>
              ))}
          </div>
        </DrawingPanel>

        <aside className="h-fit space-y-[10px] bg-cream p-[18px]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">Block A / Unit list</p>
          <h2 className="font-serif text-[26px]">{units.length} apartments</h2>
          <ul className="space-y-[5px]">
            {units.map((u) => (
              <li key={u.id}>
                <Link
                  href={`${base}/apartments/${u.id}`}
                  className="flex min-h-11 items-center justify-between gap-2 bg-white px-[9px] py-[7px] text-[12px] font-semibold transition-colors duration-[180ms] hover:bg-sand"
                >
                  <span>
                    {u.id} &nbsp;·&nbsp; {u.area} m² &nbsp;·&nbsp; {u.rooms} {u.rooms === 1 ? "room" : "rooms"}
                  </span>
                  <span className="text-[11px] text-gray">{availabilityLabel(u.availability)} ↗</span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </ExplorerShell>
  );
}
