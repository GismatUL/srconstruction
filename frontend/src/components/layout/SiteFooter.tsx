import Link from "next/link";
import { mainNav, site } from "@/lib/data/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="bg-coal text-white">
      <div className="container-sr py-14">
        <div className="grid gap-10 md:grid-cols-3">
          <div className="space-y-4">
            <Logo tone="light" />
            <p className="text-[15px] leading-relaxed">
              {site.tagline}
              <br />
              {site.city}.
            </p>
          </div>
          <nav aria-label="Footer" className="space-y-4">
            <p className="eyebrow text-sand">Explore</p>
            <ul className="space-y-3">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="link-draw text-[13px] font-semibold">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-4">
            <p className="eyebrow text-sand">Get in touch</p>
            <ul className="space-y-3 text-[13px] font-semibold">
              <li>
                <a href="tel:1144" className="link-draw">
                  {site.phoneShort}
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="link-draw">
                  {site.email}
                </a>
              </li>
            </ul>
            <address className="text-[14px] not-italic leading-relaxed">
              {site.addressShort[0]}
              <br />
              {site.addressShort[1]}
            </address>
          </div>
        </div>
        <div className="mt-12 border-t border-rule-dark pt-6 text-[11px] text-[#AFBCB0]">
          © {new Date().getFullYear()} {site.name} / {site.city}
        </div>
      </div>
    </footer>
  );
}
