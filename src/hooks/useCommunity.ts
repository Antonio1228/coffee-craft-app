import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  CommunityRecipe,
  fetchCommunityRecipes,
  shareRecipe,
  toggleLike,
  deleteSharedRecipe,
  updateSharedRecipe,
} from "../services/communityService";
import { Recipe } from "../types";
import { supabase } from "../lib/supabase";

const USER_NAME_KEY = "coffee_craft_user_name";
const DEMO_MODE = process.env.EXPO_PUBLIC_DEMO_MODE === "true";

export const useCommunity = () => {
  const [recipes, setRecipes] = useState<CommunityRecipe[]>([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [userNameSet, setUserNameSet] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // 初始化：載入 userId 和 userName
  useEffect(() => {
    (async () => {
      try {
        if (DEMO_MODE || !supabase) {
          const name = await AsyncStorage.getItem(USER_NAME_KEY);
          setUserId("demo-user");
          if (name) {
            setUserName(name);
            setUserNameSet(true);
          }
          return;
        }

        const existingSession = await supabase.auth.getSession();
        let session = existingSession.data.session;

        if (!session) {
          const anonymousSignIn = await supabase.auth.signInAnonymously();
          if (anonymousSignIn.error) {
            throw anonymousSignIn.error;
          }
          session = anonymousSignIn.data.session;
        }

        const authUser = session?.user;
        if (!authUser) {
          throw new Error("No authenticated user found for community features.");
        }

        setUserId(authUser.id);

        const [storedName, profileResult] = await Promise.all([
          AsyncStorage.getItem(USER_NAME_KEY),
          supabase
            .from("profiles")
            .select("display_name")
            .eq("id", authUser.id)
            .maybeSingle(),
        ]);

        const profileName = profileResult.data?.display_name?.trim();
        const resolvedName = profileName || storedName?.trim() || "";

        if (resolvedName) {
          setUserName(resolvedName);
          setUserNameSet(true);
        }
      } catch (e) {
        console.error("[useCommunity] Initialization failed:", e);
      } finally {
        setIsReady(true);
      }
    })();
  }, []);

  // 讀取社群食譜
  const refresh = useCallback(async () => {
    if (!userId) return false;
    setLoading(true);
    try {
      const data = await fetchCommunityRecipes(userId);
      setRecipes(data.map((r) => ({ ...r, isOwn: r.authorId === userId })));
      return true;
    } catch (e) {
      console.error("[useCommunity] fetchCommunityRecipes failed:", e);
      return false;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // 設定使用者名稱（儲存到 AsyncStorage）
  const saveUserName = useCallback(async (name: string) => {
    try {
      const trimmedName = name.trim();
      if (!trimmedName) return false;

      if (!DEMO_MODE && supabase && userId) {
        const { error } = await supabase
          .from("profiles")
          .upsert(
            {
              id: userId,
              display_name: trimmedName,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" }
          );

        if (error) {
          throw error;
        }
      }

      await AsyncStorage.setItem(USER_NAME_KEY, trimmedName);
      setUserName(trimmedName);
      setUserNameSet(true);
      return true;
    } catch (e) {
      console.error("[useCommunity] saveUserName failed:", e);
      return false;
    }
  }, [userId]);

  // 分享食譜
  const share = useCallback(
    async (recipe: Recipe): Promise<boolean> => {
      if (!userName || !userId) return false;
      try {
        const shared = await shareRecipe(recipe, userName, userId);
        setRecipes((prev) => [{ ...shared, isOwn: true }, ...prev]);
        return true;
      } catch (e) {
        console.error("[useCommunity] shareRecipe failed:", e);
        return false;
      }
    },
    [userName, userId]
  );

  // 按讚（樂觀更新；API 失敗時 log，下次 refresh 會修正）
  const like = useCallback(
    async (recipeId: string) => {
      if (!userId) return false;
      // 先套用樂觀更新
      setRecipes((prev) =>
        prev.map((r) => {
          if (r.id !== recipeId) return r;
          const hasLiked = r.likedBy.length > 0;
          return {
            ...r,
            likes: hasLiked ? r.likes - 1 : r.likes + 1,
            likedBy: hasLiked ? [] : [userId],
          };
        })
      );
      try {
        await toggleLike(recipeId, userId);
        return true;
      } catch (e) {
        console.error("[useCommunity] toggleLike failed:", e);
        // API 失敗時 rollback
        setRecipes((prev) =>
          prev.map((r) => {
            if (r.id !== recipeId) return r;
            const hasLiked = r.likedBy.length > 0;
            return {
              ...r,
              likes: hasLiked ? r.likes - 1 : r.likes + 1,
              likedBy: hasLiked ? [] : [userId],
            };
          })
        );
        return false;
      }
    },
    [userId]
  );

  // 刪除自己的分享
  const remove = useCallback(async (recipeId: string) => {
    try {
      await deleteSharedRecipe(recipeId);
      setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
      return true;
    } catch (e) {
      console.error("[useCommunity] deleteSharedRecipe failed:", e);
      return false;
    }
  }, []);

  const updateShare = useCallback(
    async (recipeId: string, recipe: Omit<Recipe, "id">) => {
      if (!userName) return false;
      try {
        const updated = await updateSharedRecipe(recipeId, recipe, userName);
        setRecipes((prev) =>
          prev.map((item) =>
            item.id === recipeId ? { ...item, ...updated, isOwn: true } : item
          )
        );
        return true;
      } catch (e) {
        console.error("[useCommunity] updateSharedRecipe failed:", e);
        return false;
      }
    },
    [userName]
  );

  return {
    recipes,
    loading,
    userId,
    userName,
    userNameSet,
    isReady,
    refresh,
    saveUserName,
    share,
    like,
    remove,
    updateShare,
  };
};
