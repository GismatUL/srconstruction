import { Reveal } from "@/components/ui/Reveal";

interface LocationSectionProps {
  eyebrow?: string;
  title: string;
  detail: string;
  mapsQuery: string;
}

/** Schematic (not to scale) location panel with a link to the real map. */
export function LocationSection({ eyebrow = "Location", title, detail, mapsQuery }: LocationSectionProps) {
  const href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
  return (
    <section className="bg-cream">
      <div className="container-sr space-y-6 py-14">
        <Reveal className="space-y-4">
          <p className="eyebrow text-gray">{eyebrow}</p>
          <h2 className="h-section">{title}</h2>
          <p className="text-[16px] text-gray">{detail}</p>
        </Reveal>
        <Reveal delay={120}>
          <SchematicMap />
        </Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="eyebrow text-gray">Schematic map · Not to scale</p>
          <a href={href} target="_blank" rel="noreferrer" className="link-draw text-[13px] font-semibold">
            Open in Maps ↗
          </a>
        </div>
      </div>
    </section>
  );
}

function SchematicMap() {
  return (
    <svg viewBox="0 0 1140 300" className="h-auto w-full rounded-[3px] bg-paper" role="img" aria-label="Schematic map">
      <defs>
        <pattern id="blocks" width="38" height="38" patternUnits="userSpaceOnUse">
          <rect width="30" height="30" x="4" y="4" fill="#ECE8DC" />
        </pattern>
      </defs>
      <rect width="1140" height="300" fill="url(#blocks)" />
      {/* Caspian coastline */}
      <path d="M0 250 C 180 230, 320 290, 520 262 S 860 220, 1140 268 L1140 300 L0 300 Z" fill="#CCD7CE" />
      {/* Main roads */}
      <path d="M-10 120 C 240 90, 520 170, 760 120 S 1040 70, 1150 96" stroke="#D9B78D" strokeWidth="10" fill="none" />
      <path d="M380 -10 C 410 90, 360 180, 430 310" stroke="#D4D4CA" strokeWidth="7" fill="none" />
      <path d="M820 -10 C 790 80, 860 170, 820 310" stroke="#D4D4CA" strokeWidth="7" fill="none" />
      {/* Pin */}
      <g transform="translate(600 140)">
        <circle r="26" fill="#172923" opacity="0.12" className="pulse-ring" style={{ transformOrigin: "center", transformBox: "fill-box" }} />
        <circle r="9" fill="#172923" />
        <circle r="3.5" fill="#D9B78D" />
      </g>
    </svg>
  );
}
