import Image from "next/image";
import Link from "next/link";
import { categoryLabels, formatDate } from "@/lib/data/journal";
import type { Article } from "@/lib/types";
import { Reveal } from "@/components/ui/Reveal";

interface ArticleCardProps {
  article: Article;
  delay?: number;
  wide?: boolean;
  /** Overrides the default image ratio. */
  imageAspect?: string;
}

export function ArticleCard({ article, delay = 0, wide = false, imageAspect }: ArticleCardProps) {
  return (
    <Reveal delay={delay} className="group relative flex flex-col gap-[11px] border-b border-line pb-5">
      <div className={`relative overflow-hidden bg-cream ${imageAspect ?? (wide ? "aspect-[1140/235]" : "aspect-[559/258]")}`}>
        <Image
          src={article.image}
          alt=""
          fill
          sizes={wide ? "100vw" : "(min-width: 768px) 50vw, 100vw"}
          className="object-cover transition-transform duration-[900ms] ease-[var(--ease-sr)] group-hover:scale-[1.04]"
        />
      </div>
      <p className="eyebrow text-gray">
        {categoryLabels[article.category]} &nbsp;/&nbsp; {formatDate(article.date)}
      </p>
      <h3 className="font-serif text-[28px] leading-tight sm:text-[38px]">
        <Link href={`/journal/${article.slug}`} className="after:absolute after:inset-0">
          {article.title}
        </Link>
      </h3>
      <p className="text-[14px] text-gray">{article.excerpt}</p>
    </Reveal>
  );
}
