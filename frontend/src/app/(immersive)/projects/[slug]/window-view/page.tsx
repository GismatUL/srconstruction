import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WindowViewLoader } from "./WindowViewLoader";
import { getProject, projects } from "@/lib/data/projects";
import { getWindowView } from "@/lib/data/tour";

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return projects.filter((p) => getWindowView(p.slug)).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const project = getProject((await params).slug);
  return project ? { title: `${project.name} · Window view` } : {};
}

export default async function WindowViewPage({ params }: { params: Params }) {
  const project = getProject((await params).slug);
  const view = project ? getWindowView(project.slug) : undefined;
  if (!project || !view) notFound();

  return (
    <WindowViewLoader
      view={view}
      projectName={project.name}
      projectSlug={project.slug}
      hasExplorer={!!project.explorer}
    />
  );
}
