import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";
import { useCallback, useEffect, useRef, useState } from "react";
import { Recipe } from "../types";

const STORAGE_KEY = "coffee_craft_custom_recipes_v1";

export const useCustomRecipes = () => {
  const [customRecipes, setCustomRecipes] = useState<Recipe[]>([]);
  const [isReady, setIsReady] = useState(false);
  const loadedRef = useRef(false);

  // 載入：App 啟動時從 AsyncStorage 讀取
  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: Recipe[] = JSON.parse(raw);
          setCustomRecipes(parsed);
        }
      } catch (e) {
        console.error("[useCustomRecipes] Failed to load custom recipes:", e);
      } finally {
        loadedRef.current = true;
        setIsReady(true);
      }
    };
    load();
  }, []);

  // 儲存：load 完成前不寫入，避免空狀態覆蓋已有資料
  useEffect(() => {
    if (!loadedRef.current) return;
    const save = async () => {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(customRecipes));
      } catch (e) {
        console.error("[useCustomRecipes] Failed to save custom recipes:", e);
      }
    };
    save();
  }, [customRecipes]);

  // 新增食譜（自動生成 id: "custom_" + Date.now()）
  const addRecipe = useCallback((recipe: Omit<Recipe, "id">) => {
    const newRecipe: Recipe = { ...recipe, id: `custom_${Crypto.randomUUID()}` };
    setCustomRecipes((prev) => [newRecipe, ...prev]);
    return newRecipe;
  }, []);

  // 刪除食譜
  const deleteRecipe = useCallback((id: string) => {
    setCustomRecipes((prev) => prev.filter((r) => r.id !== id));
  }, []);

  // 更新食譜
  const updateRecipe = useCallback(
    (id: string, updates: Partial<Omit<Recipe, "id">>) => {
      setCustomRecipes((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
      );
    },
    []
  );

  return { customRecipes, addRecipe, deleteRecipe, updateRecipe, isReady };
};
