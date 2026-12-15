import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExplorerShell } from "@/components/explorer/ExplorerShell";
import { FacadeSelector, type FacadeFloor } from "@/components/explorer/FacadeSelector";
import { explorerHref, explorerSlugs, getExplorer } from "@/lib/data/explorer";
import { getProject } from "@/lib/data/projects";
import { getWindowView } from "@/lib/data/tour";

type Params = Promise<{ slug: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return explorerSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: `${project.name} · Choose a floor` } : {};
}

export default async function ExplorerPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = getProject(slug);
  const ex = getExplorer(slug);
  if (!project || !ex) notFound();

  // Only the facade outlines and counts go to the client, not every apartment shape.
  const floors: FacadeFloor[] = ex.blocks.flatMap((b) =>
    b.floors.map((f) => ({
      block: b.id,
      number: f.number,
      polygon: f.facadePolygon,
      href: explorerHref.floor(slug, b.id, f.number),
      apartments: f.apartments.length,
      available: f.apartments.filter((a) => a.availability === "available").length,
    })),
  );
  const blocks = ex.blocks.map((b) => b.id);

  return (
    <ExplorerShell
      projectSlug={slug}
      projectName={project.name}
      step={1}
      back={{ href: `/projects/${slug}`, label: `${project.name} project` }}
      meta={`${project.name} / ${blocks.length > 1 ? `Blocks ${blocks.join(", ")}` : `Block ${blocks[0]}`}   •   01 / 03`}
      title="Choose a floor"
      text="Select a floor on the facade or use the floor controls."
      stepHrefs={{ building: explorerHref.building(slug) }}
    >
      <FacadeSelector
        projectName={project.name}
        facade={ex.facade}
        floors={floors}
        blocks={blocks}
        windowViewHref={getWindowView(slug) ? `/projects/${slug}/window-view` : undefined}
      />
    </ExplorerShell>
  );
}
