"use client";

import { ReactLenis } from "lenis/react";

/**
 * Smooth scroll global (Lenis). Area yang punya scroll sendiri — peta Leaflet,
 * dialog Radix, dropdown — dikecualikan agar tetap bisa di-scroll/zoom normal.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        smoothWheel: true,
        prevent: (node: HTMLElement) =>
          Boolean(
            node.closest?.(
              ".leaflet-container, [role='dialog'], [role='listbox'], [role='menu'], [data-lenis-prevent], [data-radix-select-viewport]"
            )
          ),
      }}
    >
      {children}
    </ReactLenis>
  );
}
