import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { site } from "@/lib/data/site";

interface HeroProps {
  image: string;
  imageAlt: string;
  eyebrow: string;
  title: ReactNode;
  text: string;
  action?: ReactNode;
  caption: string;
}

/** Full-bleed photographic hero (Figma "Homepage hero" / "Project hero"). */
export function Hero({ image, imageAlt, eyebrow, title, text, action, caption }: HeroProps) {
  const delay = (ms: number) => ({ "--rise-delay": `${ms}ms` }) as CSSProperties;
  return (
    <section className="relative isolate flex min-h-[560px] items-end overflow-hidden bg-coal text-white md:min-h-[700px]">
      <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="kenburns -z-20 object-cover" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(16,32,28,0.15)_0%,rgba(16,32,28,0.25)_45%,rgba(16,32,28,0.85)_100%)]"
      />
      <div className="container-sr pb-12 pt-32">
        <div className="max-w-[740px] space-y-[18px]">
          <p className="eyebrow rise text-sand" style={delay(100)}>
            {eyebrow}
          </p>
          <h1 className="rise font-serif text-[52px] leading-[0.98] sm:text-[72px] lg:text-[94px]" style={delay(200)}>
            {title}
          </h1>
          <p className="rise max-w-[560px] text-[17px] leading-relaxed" style={delay(380)}>
            {text}
          </p>
          {action && (
            <div className="rise pt-2" style={delay(520)}>
              {action}
            </div>
          )}
        </div>
        <div className="mt-14 border-t border-[#728277] pt-4">
          <div className="flex flex-wrap justify-between gap-4 text-[10px] font-semibold uppercase tracking-[0.1em]">
            <span>{caption}</span>
            <span>
              {site.city.toUpperCase()} &nbsp; / &nbsp; {site.coordinates}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
