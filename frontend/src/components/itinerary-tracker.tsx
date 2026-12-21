"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/api";

const STORAGE_KEY = "sapajogja-saved-itinerary-ids";

interface ItineraryTrackerContextValue {
  savedIds: Set<string>;
  isSaved: (destinationId: string) => boolean;
  markSaved: (destinationId: string) => void;
  unmarkSaved: (destinationId: string) => void;
}

const ItineraryTrackerContext = createContext<ItineraryTrackerContextValue>({
  savedIds: new Set(),
  isSaved: () => false,
  markSaved: () => {},
  unmarkSaved: () => {},
});

function readLocalIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeLocalIds(ids: Set<string>) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {}
}

export function ItineraryTrackerProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [savedIds, setSavedIds] = useState<Set<string>>(() => new Set());

  // Muat dari localStorage saat mount
  useEffect(() => {
    setSavedIds(new Set(readLocalIds()));
  }, []);

  // Sinkronkan dengan backend jika wisatawan sudah login
  useEffect(() => {
    if (!user || user.role !== "tourist") return;
    let active = true;
    api.itineraries
      .list()
      .then(async (res) => {
        if (!active || res.items.length === 0) return;
        const details = await Promise.all(
          res.items.slice(0, 10).map((it) => api.itineraries.get(it.id).catch(() => null))
        );
        if (!active) return;
        setSavedIds((prev) => {
          const next = new Set(prev);
          for (const d of details) {
            if (!d) continue;
            for (const stop of d.stops) {
              next.add(stop.destinationId);
            }
          }
          writeLocalIds(next);
          return next;
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const markSaved = useCallback((destinationId: string) => {
    setSavedIds((prev) => {
      if (prev.has(destinationId)) return prev;
      const next = new Set(prev);
      next.add(destinationId);
      writeLocalIds(next);
      return next;
    });
  }, []);

  const unmarkSaved = useCallback((destinationId: string) => {
    setSavedIds((prev) => {
      if (!prev.has(destinationId)) return prev;
      const next = new Set(prev);
      next.delete(destinationId);
      writeLocalIds(next);
      return next;
    });
  }, []);

  const isSaved = useCallback(
    (destinationId: string) => savedIds.has(destinationId),
    [savedIds]
  );

  return (
    <ItineraryTrackerContext.Provider value={{ savedIds, isSaved, markSaved, unmarkSaved }}>
      {children}
    </ItineraryTrackerContext.Provider>
  );
}

export function useItineraryTracker() {
  return useContext(ItineraryTrackerContext);
}
