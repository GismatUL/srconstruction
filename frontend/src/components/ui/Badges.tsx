import Link from "next/link";
import { statusLabels } from "@/lib/data/projects";
import type { Availability, ProjectStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[3px] bg-mint px-[9px] py-[5px] text-[10px] font-semibold uppercase tracking-[0.06em] text-green">
      <span aria-hidden>●</span> {statusLabels[status]}
    </span>
  );
}

export function TourBadge({ href }: { href?: string }) {
  const cls =
    "inline-flex items-center gap-1.5 rounded-[3px] bg-cream px-2.5 py-[7px] text-[11px] font-semibold text-ink transition-colors hover:bg-sand";
  const content = (
    <>
      <span aria-hidden className="font-serif text-[12px]">
        360°
      </span>
      tour available
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {content}
    </Link>
  ) : (
    <span className={cls}>{content}</span>
  );
}

const availability: Record<Availability, { label: string; cls: string }> = {
  available: { label: "Available", cls: "bg-[#E0E9DF] text-green" },
  reserved: { label: "Reserved", cls: "bg-sand text-ink" },
  sold: { label: "Sold", cls: "bg-white text-gray" },
};

export function AvailabilityBadge({ value }: { value: Availability }) {
  const a = availability[value];
  return (
    <span className={`inline-flex items-center gap-1 rounded-[3px] px-3 py-1.5 text-[12px] font-semibold ${a.cls}`}>
      <span aria-hidden>●</span> {a.label}
    </span>
  );
}

export function availabilityLabel(value: Availability) {
  return availability[value].label;
}
