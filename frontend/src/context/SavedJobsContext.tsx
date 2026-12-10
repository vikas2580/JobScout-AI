"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { initialSavedIds } from "@/data/jobs";

type SavedJobsContextType = {
  savedIds: string[];
  toggleSave: (id: string) => void;
  isSaved: (id: string) => boolean;
};

const SavedJobsContext = createContext<SavedJobsContextType | undefined>(
  undefined
);

export function SavedJobsProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>(initialSavedIds);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("jobscout-saved-jobs");

      if (stored) {
        const parsed: unknown = JSON.parse(stored);

        if (
          Array.isArray(parsed) &&
          parsed.every((id) => typeof id === "string")
        ) {
          setSavedIds(parsed);
        }
      }
    } catch {
      console.error("Could not load saved jobs.");
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem("jobscout-saved-jobs", JSON.stringify(savedIds));
    }
  }, [savedIds, hydrated]);

  const toggleSave = (id: string) => {
    setSavedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const isSaved = (id: string) => savedIds.includes(id);

  return (
    <SavedJobsContext.Provider value={{ savedIds, toggleSave, isSaved }}>
      {children}
    </SavedJobsContext.Provider>
  );
}

export function useSavedJobs() {
  const context = useContext(SavedJobsContext);

  if (!context) {
    throw new Error("useSavedJobs must be used inside SavedJobsProvider");
  }

  return context;
}
