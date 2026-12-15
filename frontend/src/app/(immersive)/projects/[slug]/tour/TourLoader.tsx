"use client";

import { VirtualTour } from "@/components/tour/VirtualTour";
import type { Tour } from "@/lib/data/tour";
import { useQuery } from "@/lib/useQuery";

/** Reads ?room= / ?vp= on the client, then starts the viewer at that viewpoint. */
export function TourLoader(props: {
  tour: Tour;
  backHref: string;
  consultationHref: string;
  windowViewHref?: string;
}) {
  const query = useQuery();
  if (!query) return <div className="fixed inset-0 bg-coal" aria-busy="true" />;
  const room = query.get("room");
  const initial = query.get("vp") ?? props.tour.rooms.find((r) => r.id === room)?.viewpoints[0].id;
  return <VirtualTour {...props} initialViewpoint={initial ?? undefined} />;
}
