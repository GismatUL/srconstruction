"use client";

import { WindowViewer } from "@/components/tour/WindowViewer";
import type { WindowView } from "@/lib/data/tour";
import { useQuery } from "@/lib/useQuery";

/** Window views exist for single-block projects (Oscar), so floors link to block A.
 * Client wrapper so the floor link builder (a function) never crosses the server/client boundary. */
export function WindowViewLoader({
  view,
  projectName,
  projectSlug,
  hasExplorer,
}: {
  view: WindowView;
  projectName: string;
  projectSlug: string;
  hasExplorer: boolean;
}) {
  const query = useQuery();
  if (!query) return <div className="fixed inset-0 bg-coal" aria-busy="true" />;
  const initialFloor = Number(query.get("floor")) || view.floors[Math.floor(view.floors.length / 2)];
  const explorer = `/projects/${projectSlug}/explorer`;
  return (
    <WindowViewer
      view={view}
      projectName={projectName}
      backHref={hasExplorer ? explorer : `/projects/${projectSlug}`}
      floorHref={(f) => (hasExplorer ? `${explorer}/a/${f}` : `/consultation?project=${encodeURIComponent(projectName)}`)}
      initialFloor={initialFloor}
    />
  );
}
