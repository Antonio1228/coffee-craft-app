import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const STORAGE_KEY = "coffee_craft_brew_log_v1";

export type BrewEntry = {
  id: string;
  recipeId: string;
  recipeName: string;
  method: string;
  brewedAt: number;
  coffeeG: number;
  waterMl: number;
  milkMl?: number;
  grindSetting?: string;
  totalTimeSec: number;
  rating: number; // 1-5
  notes: string;
  tastingScores?: {
    aroma: number;
    sweet: number;
    acidity: number;
    bitter: number;
    body: number;
  };
};

export const useBrewLog = () => {
  const [entries, setEntries] = useState<BrewEntry[]>([]);
  const [isReady, setIsReady] = useState(false);
  const loadedRef = useRef(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setEntries(JSON.parse(raw));
      } catch (e) {
        console.error("[useBrewLog] load failed:", e);
      } finally {
        loadedRef.current = true;
        setIsReady(true);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries)).catch(console.error);
  }, [entries]);

  const addEntry = useCallback((entry: Omit<BrewEntry, "id">) => {
    const newEntry: BrewEntry = { ...entry, id: `brew_${Crypto.randomUUID()}` };
    setEntries((prev) => [newEntry, ...prev]);
    return newEntry;
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const stats = useMemo(() => {
    const totalBrews = entries.length;
    const avgRating =
      totalBrews > 0
        ? Math.round(
            (entries.reduce((s, e) => s + e.rating, 0) / totalBrews) * 10
          ) / 10
        : 0;
    const methodCounts = entries.reduce<Record<string, number>>((acc, e) => {
      acc[e.method] = (acc[e.method] ?? 0) + 1;
      return acc;
    }, {});
    const topMethod =
      Object.entries(methodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "-";
    return { totalBrews, avgRating, methodCounts, topMethod };
  }, [entries]);

  return { entries, addEntry, deleteEntry, stats, isReady };
};
