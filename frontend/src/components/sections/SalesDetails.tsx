import Link from "next/link";
import { site } from "@/lib/data/site";

export function SalesDetails({ extended = false }: { extended?: boolean }) {
  return (
    <div className="space-y-[13px]">
      <p className="eyebrow text-gray">Sales team / Baku</p>
      <h2 className="font-serif text-[31px]">Speak to our team</h2>
      <ul className="space-y-2 text-[13px] font-semibold">
        <li>
          <a href="tel:1144" className="link-draw">
            {site.phoneShort}
          </a>
        </li>
        <li>
          <a href={site.phoneHref} className="link-draw">
            {site.phone}
          </a>
        </li>
        <li>
          <a href={`mailto:${site.email}`} className="link-draw">
            {site.email}
          </a>
        </li>
      </ul>
      <hr className="border-line" />
      <address className="text-[15px] not-italic text-gray">{site.address}</address>
      {extended && (
        <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-[13px] font-semibold">
          <li>
            <a href={site.social.instagram} target="_blank" rel="noreferrer" className="link-draw">
              Instagram ↗
            </a>
          </li>
          <li>
            <a href={site.social.facebook} target="_blank" rel="noreferrer" className="link-draw">
              Facebook ↗
            </a>
          </li>
          <li>
            <Link href="/consultation" className="link-draw">
              Project consultation ↗
            </Link>
          </li>
        </ul>
      )}
    </div>
  );
}
