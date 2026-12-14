"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArticleCard } from "@/components/sections/ArticleCard";
import { FilterBar } from "@/components/ui/FilterBar";
import { Reveal } from "@/components/ui/Reveal";
import { categoryFilters, formatDate } from "@/lib/data/journal";
import type { Article, JournalCategory } from "@/lib/types";

type Filter = JournalCategory | "all";

export function JournalIndex({ articles }: { articles: Article[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const list = filter === "all" ? articles : articles.filter((a) => a.category === filter);
  const [featured, ...rest] = list;

  return (
    <>
      <FilterBar label="Filter stories by category" options={categoryFilters} value={filter} onChange={setFilter} />
      <div aria-live="polite" className="space-y-10 pt-2">
        {featured && (
          <Reveal className="group relative grid items-center gap-7 border-b border-line pb-8 md:grid-cols-2">
            <div className="relative aspect-[556/345] overflow-hidden bg-cream">
              <Image
                src={featured.image}
                alt=""
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
              />
            </div>
            <div className="space-y-4">
              <p className="eyebrow text-gray">Featured / {formatDate(featured.date)}</p>
              <h2 className="h-section">
                <Link href={`/journal/${featured.slug}`} className="after:absolute after:inset-0">
                  {featured.title}
                </Link>
              </h2>
              <p className="text-[16px] text-gray">{featured.excerpt}</p>
              <p className="link-draw inline-block text-[13px] font-semibold">Read the story ↗</p>
            </div>
          </Reveal>
        )}
        <div className="grid gap-x-[22px] gap-y-10 md:grid-cols-2">
          {rest.map((a, i) => (
            <div key={a.slug} className={rest.length % 2 === 1 && i === rest.length - 1 ? "md:col-span-2" : ""}>
              <ArticleCard
                article={a}
                delay={(i % 2) * 120}
                wide={rest.length % 2 === 1 && i === rest.length - 1 && rest.length > 1}
              />
            </div>
          ))}
        </div>
        {list.length === 0 && <p className="text-[15px] text-gray">No stories in this category yet.</p>}
      </div>
    </>
  );
}
