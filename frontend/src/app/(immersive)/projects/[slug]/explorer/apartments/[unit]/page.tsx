import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DrawingPanel, ExplorerShell } from "@/components/explorer/ExplorerShell";
import { AvailabilityBadge, TourBadge } from "@/components/ui/Badges";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { allApartments, explorerHref, explorerSlugs, getApartment, getExplorer, getFloor, pad2 } from "@/lib/data/explorer";
import { getProject } from "@/lib/data/projects";
import { getTour, getWindowView } from "@/lib/data/tour";
import { asset } from "@/lib/asset";

type Params = Promise<{ slug: string; unit: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return explorerSlugs().flatMap((slug) => allApartments(getExplorer(slug)!).map((a) => ({ slug, unit: a.id })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, unit } = await params;
  const project = getProject(slug);
  const ex = getExplorer(slug);
  const apt = ex && getApartment(ex, unit);
  return project && apt ? { title: `${project.name} · Apartment ${apt.no} (Block ${apt.block})` } : {};
}

export default async function ApartmentPage({ params }: { params: Params }) {
  const { slug, unit } = await params;
  const project = getProject(slug);
  const ex = getExplorer(slug);
  const apt = ex && getApartment(ex, unit);
  const floor = ex && apt && getFloor(ex, apt.block, apt.floor);
  if (!project || !ex || !apt || !floor) notFound();

  const multi = ex.blocks.length > 1;
  const floorHref = explorerHref.floor(slug, apt.block, apt.floor);
  const floorLabel = `${multi ? `Block ${apt.block} · ` : ""}Floor ${pad2(apt.floor)}`;
  const idx = floor.apartments.findIndex((a) => a.id === apt.id);
  const prev = floor.apartments[idx - 1];
  const next = floor.apartments[idx + 1];
  const tour = apt.tourId ? getTour(apt.tourId) : undefined;
  const windowView = getWindowView(slug);
  const sold = apt.availability === "sold";
  const inquiry = `/consultation?project=${encodeURIComponent(project.name)}&apartment=${apt.id}`;
  const { width: pw, height: ph } = floor.planSize;

  return (
    <ExplorerShell
      projectSlug={slug}
      projectName={project.name}
      step={3}
      back={{ href: floorHref, label: floorLabel }}
      meta={`${project.name} / Block ${apt.block}   •   03 / 03`}
      title={`Apartment ${apt.no}`}
      text={`Block ${apt.block} · Floor ${pad2(apt.floor)} · ${project.name}, ${project.district.split(",")[0]}`}
      stepHrefs={{ building: explorerHref.building(slug), floor: floorHref, apartment: explorerHref.apartment(slug, apt.id) }}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_292px]">
        <DrawingPanel
          label={`№ ${apt.no} / ${apt.plan ? "Unit plan" : "Position on the floor"}`}
          project={project.name}
          caption={<span>{apt.plan ? "Original unit drawing · confirm dimensions with SR." : "Unit drawing not published yet · highlighted on the floor plan."}</span>}
        >
          {apt.plan ? (
            <div className="relative aspect-[840/560] w-full bg-white">
              <Image src={apt.plan} alt={`Apartment ${apt.no} plan`} fill sizes="(min-width: 1024px) 840px, 100vw" className="object-contain p-4" />
            </div>
          ) : (
            <div className="flex justify-center bg-white">
              <div className={`relative w-full ${ph > pw ? "max-w-[460px]" : ""}`} style={{ aspectRatio: `${pw} / ${ph}` }}>
                {floor.plan && <Image src={floor.plan} alt={`${floorLabel} plan`} fill sizes="840px" className="object-contain" />}
                <svg viewBox={`0 0 ${pw} ${ph}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden>
                  <polygon points={apt.polygon} fill="rgba(217,183,141,0.55)" stroke="#172923" strokeWidth={3} vectorEffect="non-scaling-stroke" />
                </svg>
              </div>
            </div>
          )}
        </DrawingPanel>

        <aside className="h-fit space-y-[10px] bg-cream p-[18px]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">Apartment {apt.no} / Details</p>
          <p className="font-serif text-[50px] leading-none">{apt.area} m²</p>
          <p className="text-[15px] font-semibold">
            {apt.rooms} {apt.rooms === 1 ? "room" : "rooms"} &nbsp; / &nbsp; Block {apt.block} &nbsp; / &nbsp; Floor {pad2(apt.floor)}
          </p>
          <AvailabilityBadge value={apt.availability} />
          <hr className="border-line" />
          <p className="text-[13px] text-gray">
            {sold
              ? "This apartment is sold. Ask the team about similar homes."
              : "Ask the team about the price, cash or mortgage options and a viewing."}
          </p>
          <div className="flex flex-col items-start gap-2">
            <ButtonLink href={inquiry} className="min-h-11">
              {sold ? "Ask about similar homes" : "Request this apartment"}
            </ButtonLink>
            <Link href={floorHref} className={buttonClass("outline", "min-h-11")}>
              Back to {floorLabel.toLowerCase()}
            </Link>
            <div className="flex gap-1.5">
              {prev && (
                <Link href={explorerHref.apartment(slug, prev.id)} className={buttonClass("outline", "min-h-11")}>
                  ← № {prev.no}
                </Link>
              )}
              {next && (
                <Link href={explorerHref.apartment(slug, next.id)} className={buttonClass("outline", "min-h-11")}>
                  № {next.no} →
                </Link>
              )}
            </div>
          </div>
        </aside>
      </div>

      {(tour || windowView) && (
        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          {tour ? (
            <Reveal className="bg-cream">
              <div className="space-y-[10px] p-[18px]">
                <TourBadge />
                <h2 className="font-serif text-[31px]">Virtual tour</h2>
                <p className="text-[15px] text-gray">Walk through the {apt.no} layout in an illustrative 360° tour.</p>
              </div>
              <Link href={`/projects/${project.slug}/tour`} className="group relative block aspect-[812/238] overflow-hidden">
                <Image
                  src={tour.rooms[0].thumbnail}
                  alt={`${tour.rooms[0].name} — illustrative interior`}
                  fill
                  sizes="(min-width: 1024px) 812px, 100vw"
                  className="object-cover transition-transform duration-[1.2s] group-hover:scale-[1.04]"
                />
                <span className="absolute left-4 top-4 rounded-full bg-coal/80 px-3 py-1.5 text-[11px] font-semibold text-white">
                  360°
                </span>
              </Link>
              <div className="p-[18px]">
                <ButtonLink href={`/projects/${project.slug}/tour`}>Start tour</ButtonLink>
              </div>
            </Reveal>
          ) : (
            <div />
          )}
          {windowView && (
            <Reveal delay={120} className="h-fit bg-cream">
              <div className="space-y-[10px] p-[18px]">
                <h2 className="font-serif text-[31px]">View from this floor</h2>
                <p className="text-[15px] text-gray">Floor {pad2(apt.floor)} · example outlook</p>
              </div>
              <div className="relative aspect-[320/147] overflow-hidden bg-coal">
                <Image src={asset("/images/tour/height-study.jpg")} alt="Illustrative outlook from the building" fill sizes="320px" className="object-cover" />
              </div>
              <div className="p-[18px]">
                <ButtonLink href={`/projects/${project.slug}/window-view?floor=${apt.floor}`} variant="outline">
                  Open window view
                </ButtonLink>
              </div>
            </Reveal>
          )}
        </div>
      )}
    </ExplorerShell>
  );
}
