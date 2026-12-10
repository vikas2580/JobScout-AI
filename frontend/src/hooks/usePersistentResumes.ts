"use client";

import { useEffect, useState } from "react";

const DB_NAME = "JobScoutAI";
const STORE_NAME = "resumes";
const RECORD_KEY = "resume-list";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function usePersistentResumes<T>(initialValue: T) {
  const [resumes, setResumes] = useState<T>(initialValue);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadResumes() {
      try {
        const db = await openDatabase();

        const saved = await new Promise<T | undefined>((resolve, reject) => {
          const transaction = db.transaction(STORE_NAME, "readonly");
          const request = transaction.objectStore(STORE_NAME).get(RECORD_KEY);

          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });

        if (active) {
          if (saved !== undefined) {
            setResumes(saved);
          } else {
            setResumes(initialValue);
          }
          setLoaded(true);
        }

        db.close();
      } catch (error) {
        console.error("Could not load resumes from IndexedDB:", error);
        if (active) setLoaded(true);
      }
    }

    loadResumes();

    return () => {
      active = false;
    };
  }, [initialValue]);

  useEffect(() => {
    if (!loaded) return;

    let cancelled = false;

    async function saveResumes() {
      try {
        const db = await openDatabase();

        if (cancelled) {
          db.close();
          return;
        }

        await new Promise<void>((resolve, reject) => {
          const transaction = db.transaction(STORE_NAME, "readwrite");
          transaction.objectStore(STORE_NAME).put(resumes, RECORD_KEY);

          transaction.oncomplete = () => resolve();
          transaction.onerror = () => reject(transaction.error);
          transaction.onabort = () => reject(transaction.error);
        });

        db.close();
      } catch (error) {
        console.error("Could not save resumes to IndexedDB:", error);
      }
    }

    saveResumes();

    return () => {
      cancelled = true;
    };
  }, [resumes, loaded]);

  return [resumes, setResumes, loaded] as const;
}
