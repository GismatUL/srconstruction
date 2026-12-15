import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DrawingPanel, ExplorerShell } from "@/components/explorer/ExplorerShell";
import { AvailabilityBadge, TourBadge } from "@/components/ui/Badges";
import { ButtonLink, buttonClass } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { apartments, getApartment, pad2 } from "@/lib/data/oscar";
import { getProject, projects } from "@/lib/data/projects";
import { getTour, getWindowView } from "@/lib/data/tour";
import { asset } from "@/lib/asset";

type Params = Promise<{ slug: string; unit: string }>;

export function generateStaticParams() {
  return projects.filter((p) => p.explorer).flatMap((p) => apartments.map((a) => ({ slug: p.slug, unit: a.id })));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug, unit } = await params;
  const project = getProject(slug);
  const apt = getApartment(unit);
  return project && apt ? { title: `${project.name} · Apartment ${apt.id}` } : {};
}

export default async function ApartmentPage({ params }: { params: Params }) {
  const { slug, unit } = await params;
  const project = getProject(slug);
  const apt = getApartment(unit);
  if (!project?.explorer || !apt) notFound();

  const base = `/projects/${project.slug}/explorer`;
  const idx = apartments.findIndex((a) => a.id === apt.id);
  const prev = apartments[idx - 1];
  const next = apartments[idx + 1];
  const tour = apt.tourId ? getTour(apt.tourId) : undefined;
  const windowView = getWindowView(project.slug);
  const sold = apt.availability === "sold";
  const inquiry = `/consultation?project=${encodeURIComponent(project.name)}&apartment=${apt.id}`;

  return (
    <ExplorerShell
      projectSlug={project.slug}
      projectName={project.name}
      step={3}
      back={{ href: `${base}/floors/${apt.floor}`, label: `Floor ${pad2(apt.floor)}` }}
      meta={`${project.name} / Block ${apt.block}   •   03 / 03`}
      title={`Apartment ${apt.id}`}
      text={`Block ${apt.block} · Floor ${pad2(apt.floor)} · ${project.name}, ${project.district.split(",")[0]}`}
      stepHrefs={{ building: base, floor: `${base}/floors/${apt.floor}`, apartment: `${base}/apartments/${apt.id}` }}
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_292px]">
        <DrawingPanel
          label={`${apt.id} / Unit plan`}
          project={project.name}
          caption={<span>Original unit drawing · confirm dimensions with SR.</span>}
        >
          <div className="relative aspect-[840/480] w-full bg-white">
            <Image src={apt.plan} alt={`Apartment ${apt.id} plan`} fill sizes="(min-width: 1024px) 840px, 100vw" className="object-contain p-4" />
          </div>
        </DrawingPanel>

        <aside className="h-fit space-y-[10px] bg-cream p-[18px]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-gray">Unit {apt.id} / Details</p>
          <p className="font-serif text-[50px] leading-none">{apt.area} m²</p>
          <p className="text-[15px] font-semibold">
            {apt.rooms} {apt.rooms === 1 ? "room" : "rooms"} &nbsp; / &nbsp; Block {apt.block}
          </p>
          <AvailabilityBadge value={apt.availability} />
          <hr className="border-line" />
          <p className="text-[13px] text-gray">
            {sold
              ? "This apartment is shown for reference. Ask the team about similar homes."
              : "Ask the team about pricing, payment options and a viewing."}
          </p>
          <div className="flex flex-col items-start gap-2">
            <ButtonLink href={inquiry} className="min-h-11">
              {sold ? "Ask about similar homes" : "Ask about this home"}
            </ButtonLink>
            <Link href={`${base}/floors/${apt.floor}`} className={buttonClass("outline", "min-h-11")}>
              Back to floor {pad2(apt.floor)}
            </Link>
            <div className="flex gap-1.5">
              {prev && (
                <Link href={`${base}/apartments/${prev.id}`} className={buttonClass("outline", "min-h-11")}>
                  ← {prev.id}
                </Link>
              )}
              {next && (
                <Link href={`${base}/apartments/${next.id}`} className={buttonClass("outline", "min-h-11")}>
                  {next.id} →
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
                <p className="text-[15px] text-gray">Walk through the {apt.id} layout in an illustrative 360° tour.</p>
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
