"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { formatIdr } from "@/lib/utils";

export interface MapMarkerItem {
  id: string;
  slug?: string;
  name: string;
  latitude: number;
  longitude: number;
  ticketPriceIdr?: number | null;
  sequenceNumber?: number;
  photoUrl?: string;
}

interface LeafletMapProps {
  markers: MapMarkerItem[];
  highlightedId?: string | null;
  showPolyline?: boolean;
  selectable?: boolean;
  onSelectCoordinate?: (lat: number, lng: number) => void;
  heightClassName?: string;
}

const YOGYA_CENTER: [number, number] = [-7.7956, 110.3695];

export default function LeafletMap({
  markers,
  highlightedId,
  showPolyline = false,
  selectable = false,
  onSelectCoordinate,
  heightClassName = "h-[460px]",
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: YOGYA_CENTER,
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    if (selectable && onSelectCoordinate) {
      map.on("click", (e: L.LeafletMouseEvent) => {
        onSelectCoordinate(
          Number(e.latlng.lat.toFixed(6)),
          Number(e.latlng.lng.toFixed(6))
        );
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, [selectable, onSelectCoordinate]);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (markers.length === 0) {
      map.setView(YOGYA_CENTER, 13);
      return;
    }

    const latLngs: [number, number][] = [];

    markers.forEach((m) => {
      const pos: [number, number] = [m.latitude, m.longitude];
      latLngs.push(pos);
      const isHighlighted = highlightedId === m.id;
      const isNumbered = typeof m.sequenceNumber === "number";

      const iconHtml = isNumbered
        ? `<div style="width:28px;height:28px;border-radius:9999px;background:var(--primary);color:#FAF9F6;border:2px solid #FFFFFF;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;box-shadow:0 2px 6px rgba(28,25,23,0.25);">${m.sequenceNumber}</div>`
        : isHighlighted
        ? `<div style="width:20px;height:20px;border-radius:9999px;background:var(--primary);border:2.5px solid #FFFFFF;transform:scale(1.15);box-shadow:0 2px 8px rgba(154,52,18,0.45);"></div>`
        : `<div style="width:14px;height:14px;border-radius:9999px;background:#FFFFFF;border:2.5px solid #1C1917;box-shadow:0 1px 4px rgba(28,25,23,0.25);"></div>`;

      const icon = L.divIcon({
        html: iconHtml,
        className: "",
        iconSize: isNumbered ? [28, 28] : isHighlighted ? [20, 20] : [14, 14],
        iconAnchor: isNumbered ? [14, 14] : isHighlighted ? [10, 10] : [7, 7],
      });

      const marker = L.marker(pos, { icon }).addTo(layer);

      const safeName = m.name.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const priceText = formatIdr(m.ticketPriceIdr);
      const detailLink = m.slug
        ? `<a href="/destinations/${encodeURIComponent(
            m.slug
          )}" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:600;color:var(--primary);text-decoration:none;">Lihat Detail &rarr;</a>`
        : "";

      marker.bindPopup(
        `<div style="padding:10px 12px;min-width:170px;font-family:inherit;">
          <p style="margin:0;font-size:13px;font-weight:600;color:#1C1917;">${safeName}</p>
          ${
            m.ticketPriceIdr !== undefined
              ? `<p style="margin:3px 0 0;font-size:12px;color:#6B655E;">${priceText}</p>`
              : ""
          }
          ${detailLink}
        </div>`
      );
    });

    if (showPolyline && latLngs.length >= 2) {
      L.polyline(latLngs, {
        color: "#9A3412",
        weight: 3,
        opacity: 0.7,
        dashArray: "6, 6",
      }).addTo(layer);
    }

    if (latLngs.length === 1) {
      map.setView(latLngs[0], 14);
    } else {
      map.fitBounds(L.latLngBounds(latLngs), { padding: [36, 36], maxZoom: 15 });
    }
  }, [markers, highlightedId, showPolyline]);

  return (
    <div
      ref={containerRef}
      className={`w-full rounded-xl border border-[#E7E5E0] overflow-hidden ${heightClassName}`}
    />
  );
}
