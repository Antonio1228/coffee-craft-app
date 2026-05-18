export type Method = "手沖" | "浸泡" | "義式" | "奶咖" | "特調";
export type Level = "新手" | "中階" | "進階";

export type Recipe = {
  id: string;
  name: string;
  method: Method;
  level: Level;
  minutes: number;
  tags: string[];
  description: string;
  equipment: string[];
  grind: string;
  waterTemp: string;
  baseCoffeeG: number;
  baseWaterMl: number;
  baseMilkMl?: number;
  tips: string;
  steps: string[];
};

export type StorageState = {
  favorites: string[];
  learned: string[];
  notes: Record<string, string>;
};

export type MethodFilter = "全部" | Method;
