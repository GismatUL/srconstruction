"use client";

import { useEffect, useState } from "react";

/**
 * Reads the URL query once on the client.
 * Returns null during server rendering / before mount, so pages stay statically exportable
 * (no `searchParams` on the server, no Suspense boundary needed).
 */
export function useQuery() {
  const [query, setQuery] = useState<URLSearchParams | null>(null);
  useEffect(() => setQuery(new URLSearchParams(window.location.search)), []);
  return query;
}
