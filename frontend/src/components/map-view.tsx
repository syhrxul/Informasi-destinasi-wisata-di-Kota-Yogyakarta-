"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import type { MapMarkerItem } from "@/components/leaflet-map";

const DynamicLeafletMap = dynamic(() => import("@/components/leaflet-map"), {
  ssr: false,
  loading: () => <Skeleton className="h-full min-h-[360px] w-full rounded-xl" />,
});

export type { MapMarkerItem };

export function MapView(props: {
  markers: MapMarkerItem[];
  highlightedId?: string | null;
  showPolyline?: boolean;
  selectable?: boolean;
  onSelectCoordinate?: (lat: number, lng: number) => void;
  heightClassName?: string;
}) {
  return <DynamicLeafletMap {...props} />;
}
