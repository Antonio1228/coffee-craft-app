import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "coffee_craft_tasting_scores_v1";

export type TastingScores = {
  aroma: number;
  sweet: number;
  acidity: number;
  bitter: number;
  body: number;
};

type ScoresMap = Record<string, TastingScores>;

const EMPTY: TastingScores = { aroma: 0, sweet: 0, acidity: 0, bitter: 0, body: 0 };

export const useTastingScores = () => {
  const [scoresMap, setScoresMap] = useState<ScoresMap>({});
  const loadedRef = useRef(false);

  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setScoresMap(JSON.parse(raw));
      } catch (e) {
        console.error("[useTastingScores] load failed:", e);
      } finally {
        loadedRef.current = true;
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!loadedRef.current) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(scoresMap)).catch(console.error);
  }, [scoresMap]);

  const getScores = useCallback(
    (recipeId: string): TastingScores => scoresMap[recipeId] ?? EMPTY,
    [scoresMap]
  );

  const setScores = useCallback((recipeId: string, scores: TastingScores) => {
    setScoresMap((prev) => ({ ...prev, [recipeId]: scores }));
  }, []);

  return { getScores, setScores };
};
