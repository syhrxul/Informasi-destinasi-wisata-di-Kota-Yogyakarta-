"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { api } from "@/lib/api";
import { readGuestItinerary } from "@/lib/guest-itinerary";

const STORAGE_KEY = "sapajogja-saved-itinerary-ids";

interface ItineraryTrackerContextValue {
  savedIds: Set<string>;
  isSaved: (destinationId: string) => boolean;
  markSaved: (destinationId: string) => void;
  unmarkSaved: (destinationId: string) => void;
  syncSavedIds: (ids: string[]) => void;
}

const ItineraryTrackerContext = createContext<ItineraryTrackerContextValue>({
  savedIds: new Set(),
  isSaved: () => false,
  markSaved: () => {},
  unmarkSaved: () => {},
  syncSavedIds: () => {},
});

function readLocalIds(): string[] {
  if (typeof window === "undefined") return [];
  const combined = new Set<string>();
  try {
    const guest = readGuestItinerary();
    if (guest) {
      for (const d of guest.destinations) combined.add(d.id);
    }
  } catch {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const x of parsed) {
          if (typeof x === "string") combined.add(x);
        }
      }
    }
  } catch {}
  return Array.from(combined);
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

  // Muat dari localStorage / draf tamu saat mount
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
        if (!active) return;
        const details = await Promise.all(
          res.items.slice(0, 10).map((it) => api.itineraries.get(it.id).catch(() => null))
        );
        if (!active) return;
        const next = new Set<string>();
        for (const d of details) {
          if (!d) continue;
          for (const stop of d.stops) {
            next.add(stop.destinationId);
          }
        }
        writeLocalIds(next);
        setSavedIds(next);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const syncSavedIds = useCallback((ids: string[]) => {
    const next = new Set(ids);
    writeLocalIds(next);
    setSavedIds(next);
  }, []);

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
    <ItineraryTrackerContext.Provider
      value={{ savedIds, isSaved, markSaved, unmarkSaved, syncSavedIds }}
    >
      {children}
    </ItineraryTrackerContext.Provider>
  );
}

export function useItineraryTracker() {
  return useContext(ItineraryTrackerContext);
}
