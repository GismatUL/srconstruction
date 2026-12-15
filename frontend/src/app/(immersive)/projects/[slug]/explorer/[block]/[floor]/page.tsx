import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExplorerShell } from "@/components/explorer/ExplorerShell";
import { FloorPlanExplorer, type PlanUnit } from "@/components/explorer/FloorPlanExplorer";
import { buttonClass } from "@/components/ui/Button";
import { explorerHref, explorerSlugs, getBlock, getExplorer, getFloor, pad2 } from "@/lib/data/explorer";
import { getProject } from "@/lib/data/projects";

type Params = Promise<{ slug: string; block: string; floor: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return explorerSlugs().flatMap((slug) =>
    getExplorer(slug)!.blocks.flatMap((b) =>
      b.floors.map((f) => ({ slug, block: b.id.toLowerCase(), floor: String(f.number) })),
    ),
  );
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, block, floor } = await params;
  const project = getProject(slug);
  return project ? { title: `${project.name} · Block ${block.toUpperCase()} · Floor ${pad2(Number(floor))}` } : {};
}

export default async function FloorPage({ params }: { params: Params }) {
  const { slug, block: blockParam, floor: floorParam } = await params;
  const project = getProject(slug);
  const ex = getExplorer(slug);
  const block = ex && getBlock(ex, blockParam);
  const floor = ex && getFloor(ex, blockParam, Number(floorParam));
  if (!project || !ex || !block || !floor) notFound();

  const multi = ex.blocks.length > 1;
  const title = `${multi ? `Block ${block.id} · ` : ""}Floor ${pad2(floor.number)}`;
  const idx = block.floors.findIndex((f) => f.number === floor.number); // top floor first
  const above = block.floors[idx - 1];
  const below = block.floors[idx + 1];

  const units: PlanUnit[] = floor.apartments.map((a) => ({
    id: a.id,
    no: a.no,
    rooms: a.rooms,
    area: a.area,
    availability: a.availability,
    polygon: a.polygon,
    href: explorerHref.apartment(slug, a.id),
    tourHref: a.tourId ? `/projects/${slug}/tour` : undefined,
  }));

  return (
    <ExplorerShell
      projectSlug={slug}
      projectName={project.name}
      step={2}
      back={{ href: explorerHref.building(slug, multi ? block.id : undefined), label: "Building view" }}
      meta={`${project.name} / Block ${block.id}   •   02 / 03`}
      title={title}
      text="Select an apartment on the plan or in the list."
      stepHrefs={{ building: explorerHref.building(slug), floor: explorerHref.floor(slug, block.id, floor.number) }}
    >
      <nav aria-label="Change floor" className="mb-4 flex flex-wrap items-center gap-1.5">
        {above ? (
          <Link href={explorerHref.floor(slug, block.id, above.number)} className={buttonClass("outline", "min-h-11")}>
            ↑ Floor {pad2(above.number)}
          </Link>
        ) : (
          <span className={buttonClass("outline", "min-h-11 opacity-40")}>↑ Top floor</span>
        )}
        {below ? (
          <Link href={explorerHref.floor(slug, block.id, below.number)} className={buttonClass("outline", "min-h-11")}>
            ↓ Floor {pad2(below.number)}
          </Link>
        ) : (
          <span className={buttonClass("outline", "min-h-11 opacity-40")}>↓ Lowest floor</span>
        )}
        {multi &&
          ex.blocks
            .filter((b) => b.id !== block.id)
            .map((b) => {
              const same = b.floors.find((f) => f.number === floor.number) ?? b.floors[0];
              return (
                <Link key={b.id} href={explorerHref.floor(slug, b.id, same.number)} className={buttonClass("outline", "min-h-11")}>
                  Block {b.id}
                </Link>
              );
            })}
      </nav>

      <FloorPlanExplorer
        title={title}
        projectName={project.name}
        plan={floor.plan}
        planWidth={floor.planSize.width}
        planHeight={floor.planSize.height}
        units={units}
      />
    </ExplorerShell>
  );
}
