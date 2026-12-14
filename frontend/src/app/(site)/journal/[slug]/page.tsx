import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/ui/Reveal";
import { articles, categoryLabels, formatDate, getArticle } from "@/lib/data/journal";
import { ReadingProgress } from "./ReadingProgress";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const article = getArticle((await params).slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: { type: "article", publishedTime: article.date, images: [article.image] },
  };
}

export default async function ArticlePage({ params }: { params: Params }) {
  const article = getArticle((await params).slug);
  if (!article) notFound();

  return (
    <article>
      <ReadingProgress />
      <header className="container-sr space-y-6 py-[65px]">
        <Link href="/journal" className="link-draw inline-block text-[13px] font-semibold">
          ← Back to journal
        </Link>
        <Reveal className="max-w-[900px] space-y-4">
          <p className="eyebrow text-gray">
            {categoryLabels[article.category]} / <time dateTime={article.date}>{formatDate(article.date, "long")}</time>
          </p>
          <h1 className="display">{article.title}</h1>
          <p className="lead">{article.excerpt}</p>
        </Reveal>
        <Reveal variant="image" className="relative aspect-[1140/521] overflow-hidden">
          <Image src={article.image} alt="" fill priority sizes="100vw" className="object-cover" />
        </Reveal>
      </header>
      <div className="container-sr pb-[65px]">
        <div className="mx-auto max-w-[692px] space-y-6">
          {article.sections.map((s) => (
            <Reveal key={s.heading} className="space-y-3">
              <h2 className="font-serif text-[26px] leading-tight sm:text-[30px]">{s.heading}</h2>
              <p className="text-[16px] leading-[1.7] text-gray">{s.body}</p>
            </Reveal>
          ))}
          <div className="border-t border-line pt-6">
            <Link href="/journal" className="link-draw text-[13px] font-semibold">
              ← Explore more guides
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
