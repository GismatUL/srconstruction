"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/sections/ProjectCard";
import { FilterBar } from "@/components/ui/FilterBar";
import type { Project, ProjectStatus } from "@/lib/types";

type Filter = ProjectStatus | "all";

const options: { value: Filter; label: string }[] = [
  { value: "all", label: "All projects" },
  { value: "completed", label: "Completed" },
  { value: "under-construction", label: "Under construction" },
  { value: "upcoming", label: "Upcoming" },
];

export function ProjectIndex({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const shown = filter === "all" ? projects : projects.filter((p) => p.status === filter);

  return (
    <>
      <FilterBar label="Filter projects by status" options={options} value={filter} onChange={setFilter} />
      <div aria-live="polite" className="grid gap-x-[22px] gap-y-10 pt-2 md:grid-cols-2">
        {shown.map((p, i) => (
          <ProjectCard key={p.slug} project={p} showStatus delay={(i % 2) * 120} imageAspect="aspect-[559/365]" />
        ))}
        {shown.length === 0 && (
          <p className="text-[15px] text-gray md:col-span-2">
            No projects in this category right now. Ask the sales team about upcoming launches.
          </p>
        )}
      </div>
    </>
  );
}
