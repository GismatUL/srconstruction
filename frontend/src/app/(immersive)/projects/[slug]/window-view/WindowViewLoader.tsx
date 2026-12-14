"use client";

import { WindowViewer } from "@/components/tour/WindowViewer";
import type { WindowView } from "@/lib/data/tour";

/** Client wrapper so the floor link builder (a function) never crosses the server/client boundary. */
export function WindowViewLoader({
  view,
  projectName,
  projectSlug,
  hasExplorer,
  initialFloor,
}: {
  view: WindowView;
  projectName: string;
  projectSlug: string;
  hasExplorer: boolean;
  initialFloor: number;
}) {
  const explorer = `/projects/${projectSlug}/explorer`;
  return (
    <WindowViewer
      view={view}
      projectName={projectName}
      backHref={hasExplorer ? explorer : `/projects/${projectSlug}`}
      floorHref={(f) => (hasExplorer ? `${explorer}/floors/${f}` : `/consultation?project=${encodeURIComponent(projectName)}`)}
      initialFloor={initialFloor}
    />
  );
}
