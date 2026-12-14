"use client";

import { useEffect, useRef, useState } from "react";
import type { Viewer } from "@photo-sphere-viewer/core";
import type { MarkersPlugin } from "@photo-sphere-viewer/markers-plugin";
import type { GyroscopePlugin } from "@photo-sphere-viewer/gyroscope-plugin";

export interface PanoramaApi {
  viewer: Viewer;
  markers: MarkersPlugin;
  gyroscope: GyroscopePlugin | null;
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Creates a Photo Sphere Viewer (core + markers + gyroscope) in `container`.
 * Loaded dynamically so three.js never runs on the server.
 */
export function usePanorama(initialPanorama: string, initialYaw = 0) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [api, setApi] = useState<PanoramaApi | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let destroyed = false;
    let viewer: Viewer | null = null;

    (async () => {
      // Fail early with a helpful message if the panoramas were not downloaded yet.
      const head = await fetch(initialPanorama, { method: "HEAD" }).catch(() => null);
      if (!head?.ok) {
        if (!destroyed) setError("Panorama images are missing. Run `npm run assets` in /frontend to download them.");
        return;
      }

      const [{ Viewer }, { MarkersPlugin }, { GyroscopePlugin }] = await Promise.all([
        import("@photo-sphere-viewer/core"),
        import("@photo-sphere-viewer/markers-plugin"),
        import("@photo-sphere-viewer/gyroscope-plugin"),
      ]);
      if (destroyed || !containerRef.current) return;

      viewer = new Viewer({
        container: containerRef.current,
        panorama: initialPanorama,
        defaultYaw: initialYaw,
        defaultPitch: 0,
        defaultZoomLvl: 20,
        navbar: false,
        mousewheel: true,
        mousewheelCtrlKey: false,
        touchmoveTwoFingers: false,
        moveInertia: !prefersReducedMotion(),
        loadingTxt: "Loading view…",
        plugins: [
          [MarkersPlugin, { markers: [] }],
          [GyroscopePlugin, { touchmove: true }],
        ],
      });

      viewer.addEventListener(
        "ready",
        () => {
          if (destroyed || !viewer) return;
          setApi({
            viewer,
            markers: viewer.getPlugin(MarkersPlugin) as MarkersPlugin,
            gyroscope: (viewer.getPlugin(GyroscopePlugin) as GyroscopePlugin) ?? null,
          });
        },
        { once: true },
      );
    })().catch((e) => {
      console.error(e);
      if (!destroyed) setError("The 360° viewer couldn’t start on this device.");
    });

    return () => {
      destroyed = true;
      viewer?.destroy();
      setApi(null);
    };
    // The viewer is created once; later panoramas are loaded with setPanorama().
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { containerRef, api, error };
}
