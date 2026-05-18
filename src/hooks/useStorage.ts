import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "coffee_craft_learning_state_v2";

type StorageState = {
  favorites: string[];
  learned: string[];
  notes: Record<string, string>;
};

const DEFAULT_STATE: StorageState = {
  favorites: [],
  learned: [],
  notes: {},
};

export const useStorage = () => {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [learned, setLearned] = useState<string[]>([]);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [isReady, setIsReady] = useState(false);
  const loadedRef = useRef(false);

  // Load from AsyncStorage on mount
  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: StorageState = JSON.parse(raw);
          setFavorites(parsed.favorites ?? DEFAULT_STATE.favorites);
          setLearned(parsed.learned ?? DEFAULT_STATE.learned);
          setNotes(parsed.notes ?? DEFAULT_STATE.notes);
        }
      } catch (e) {
        console.error("[useStorage] Failed to load state:", e);
      } finally {
        loadedRef.current = true;
        setIsReady(true);
      }
    };
    load();
  }, []);

  // Persist to AsyncStorage whenever state changes — skip until load completes
  useEffect(() => {
    if (!loadedRef.current) return;
    const save = async () => {
      try {
        const state: StorageState = { favorites, learned, notes };
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {
        console.error("[useStorage] Failed to save state:", e);
      }
    };
    save();
  }, [favorites, learned, notes]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleLearned = useCallback((id: string) => {
    setLearned((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const setNote = useCallback((id: string, note: string) => {
    setNotes((prev) => ({ ...prev, [id]: note }));
  }, []);

  const removeRecipeArtifacts = useCallback((id: string) => {
    setFavorites((prev) => prev.filter((item) => item !== id));
    setLearned((prev) => prev.filter((item) => item !== id));
    setNotes((prev) => {
      if (!(id in prev)) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  return {
    favorites,
    learned,
    notes,
    toggleFavorite,
    toggleLearned,
    setNote,
    removeRecipeArtifacts,
    isReady,
  };
};
