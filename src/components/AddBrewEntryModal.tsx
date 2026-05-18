import React, { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Method, Recipe } from "../types";
import { BrewEntry } from "../hooks/useBrewLog";
import { TastingRadar, TastingScores } from "./TastingRadar";
import { showFormAlert } from "../lib/feedback";
import { getListBottomPadding } from "../lib/safeArea";

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (entry: Omit<BrewEntry, "id">) => void;
  recipe?: Recipe | null;
};

const METHODS: Method[] = ["手沖", "浸泡", "義式", "奶咖", "特調"];

export function AddBrewEntryModal({ visible, onClose, onSave, recipe }: Props) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isNarrow = width < 380;
  const contentBottomPadding = getListBottomPadding(insets.bottom);

  const [recipeName, setRecipeName] = useState("");
  const [method, setMethod] = useState<Method>("手沖");
  const [coffeeG, setCoffeeG] = useState("");
  const [waterMl, setWaterMl] = useState("");
  const [milkMl, setMilkMl] = useState("");
  const [grind, setGrind] = useState("");
  const [timeMin, setTimeMin] = useState("");
  const [timeSec, setTimeSec] = useState("");
  const [rating, setRating] = useState(0);
  const [notes, setNotes] = useState("");
  const [tastingScores, setTastingScores] = useState<TastingScores>({
    aroma: 0,
    sweet: 0,
    acidity: 0,
    bitter: 0,
    body: 0,
  });

  // Prefill from recipe
  useEffect(() => {
    if (!visible) return;
    if (recipe) {
      setRecipeName(recipe.name);
      setMethod(recipe.method);
      setCoffeeG(String(recipe.baseCoffeeG));
      setWaterMl(String(recipe.baseWaterMl));
      setMilkMl(recipe.baseMilkMl ? String(recipe.baseMilkMl) : "");
      setGrind(recipe.grind);
      const m = Math.floor(recipe.minutes);
      setTimeMin(String(m));
      setTimeSec("0");
    } else {
      setRecipeName("");
      setMethod("手沖");
      setCoffeeG("");
      setWaterMl("");
      setMilkMl("");
      setGrind("");
      setTimeMin("");
      setTimeSec("");
    }
    setRating(0);
    setNotes("");
    setTastingScores({
      aroma: 0,
      sweet: 0,
      acidity: 0,
      bitter: 0,
      body: 0,
    });
  }, [visible, recipe]);

  const handleSave = () => {
    // 名稱驗證
    if (!recipeName.trim()) {
      showFormAlert("請先輸入這杯咖啡的名稱。");
      return;
    }

    // 評分驗證
    if (rating < 1 || rating > 5) {
      showFormAlert("請點選星星，替這杯咖啡留下一個 1 到 5 分的感受。");
      return;
    }

    // 數值驗證
    const parsedCoffee = parseFloat(coffeeG) || 0;
    const parsedWater = parseFloat(waterMl) || 0;
    if (parsedCoffee <= 0 || parsedWater <= 0) {
      showFormAlert("咖啡豆和水量都需要大於 0，才能把這杯記完整。");
      return;
    }

    // 時間驗證
    const parsedMin = parseInt(timeMin, 10) || 0;
    const parsedSec = parseInt(timeSec, 10) || 0;
    if (parsedSec < 0 || parsedSec > 59) {
      showFormAlert("秒數請填 0 到 59 之間。");
      return;
    }
    const totalSec = parsedMin * 60 + parsedSec;

    // 牛奶量（選填，但若填寫須 > 0）
    const parsedMilk = milkMl ? parseFloat(milkMl) : undefined;
    if (parsedMilk !== undefined && parsedMilk <= 0) {
      showFormAlert("如果有填牛奶量，數字需要大於 0。");
      return;
    }

    onSave({
      recipeId: recipe?.id ?? `manual_${Date.now()}`,
      recipeName: recipeName.trim(),
      method,
      brewedAt: Date.now(),
      coffeeG: parsedCoffee,
      waterMl: parsedWater,
      milkMl: parsedMilk,
      grindSetting: grind.trim() || undefined,
      totalTimeSec: totalSec,
      rating,
      notes: notes.trim(),
      tastingScores,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <SafeAreaProvider>
      <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            { paddingBottom: contentBottomPadding },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>記錄沖煮</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>×</Text>
            </Pressable>
          </View>

          {/* Recipe name */}
          <Text style={styles.label}>食譜名稱 *</Text>
          <TextInput
            style={styles.input}
            value={recipeName}
            onChangeText={setRecipeName}
            placeholder="例：V60 經典手沖"
            placeholderTextColor="#b0958a"
            underlineColorAndroid="transparent"
          />

          {recipe && (
            <View style={styles.prefillCard}>
              <Text style={styles.prefillEyebrow}>這次沿用的基準配方</Text>
              <Text style={styles.prefillTitle}>
                {recipe.baseCoffeeG}g / {recipe.baseWaterMl}ml / {recipe.waterTemp}
              </Text>
              <Text style={styles.prefillText}>
                已先幫你帶入原始參數，這一筆只需要記錄你實際怎麼微調、最後喝起來如何。
              </Text>
            </View>
          )}

          {/* Method */}
          <Text style={styles.label}>沖煮方法</Text>
          <View style={styles.chipsRow}>
            {METHODS.map((m) => (
              <Pressable
                key={m}
                style={[styles.chip, method === m && styles.chipActive]}
                onPress={() => setMethod(m)}
              >
                <Text
                  style={[
                    styles.chipText,
                    method === m && styles.chipTextActive,
                  ]}
                >
                  {m}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Amounts row */}
          <View style={[styles.row, isNarrow && styles.rowStack]}>
            <View style={styles.halfField}>
              <Text style={styles.label}>咖啡豆 (g)</Text>
              <TextInput
                style={styles.input}
                value={coffeeG}
                onChangeText={setCoffeeG}
                keyboardType="numeric"
                placeholder="15"
                placeholderTextColor="#b0958a"
                underlineColorAndroid="transparent"
              />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.label}>水量 (ml)</Text>
              <TextInput
                style={styles.input}
                value={waterMl}
                onChangeText={setWaterMl}
                keyboardType="numeric"
                placeholder="240"
                placeholderTextColor="#b0958a"
                underlineColorAndroid="transparent"
              />
            </View>
          </View>

          <View style={[styles.row, isNarrow && styles.rowStack]}>
            <View style={styles.halfField}>
              <Text style={styles.label}>牛奶 (ml, 選填)</Text>
              <TextInput
                style={styles.input}
                value={milkMl}
                onChangeText={setMilkMl}
                keyboardType="numeric"
                placeholder="-"
                placeholderTextColor="#b0958a"
                underlineColorAndroid="transparent"
              />
            </View>
            <View style={styles.halfField}>
              <Text style={styles.label}>研磨設定</Text>
              <TextInput
                style={styles.input}
                value={grind}
                onChangeText={setGrind}
                placeholder="例：C40 #24"
                placeholderTextColor="#b0958a"
                underlineColorAndroid="transparent"
              />
            </View>
          </View>

          {/* Time */}
          <Text style={styles.label}>沖煮時間</Text>
          <View style={[styles.timeRow, isNarrow && styles.timeRowStack]}>
            <TextInput
              style={[styles.input, styles.timeInput]}
              value={timeMin}
              onChangeText={setTimeMin}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
            <Text style={styles.timeSep}>分</Text>
            <TextInput
              style={[styles.input, styles.timeInput]}
              value={timeSec}
              onChangeText={setTimeSec}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
            <Text style={styles.timeSep}>秒</Text>
          </View>

          {/* Rating */}
          <Text style={styles.label}>整體評分 *</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setRating(n)} hitSlop={6}>
                <Text style={[styles.star, n <= rating && styles.starFilled]}>
                  {n <= rating ? "★" : "☆"}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>風味印象（選填）</Text>
          <TastingRadar
            scores={tastingScores}
            onScoresChange={setTastingScores}
          />
          <Text style={styles.helperText}>
            不用一次填滿五項，抓住最有感的兩三個面向就很夠用了。
          </Text>

          {/* Notes */}
          <Text style={styles.label}>筆記</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            value={notes}
            onChangeText={setNotes}
            multiline
            placeholder="記錄你的沖煮心得..."
            placeholderTextColor="#b0958a"
            textAlignVertical="top"
            underlineColorAndroid="transparent"
          />

          {/* Buttons */}
          <View style={[styles.buttonsRow, isNarrow && styles.buttonsRowStack]}>
            <Pressable
              style={({ pressed }) => [
                styles.btn,
                styles.cancelBtn,
                pressed && styles.pressed,
              ]}
              onPress={onClose}
            >
              <Text style={styles.cancelBtnText}>取消</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [
                styles.btn,
                styles.saveBtn,
                pressed && styles.pressed,
              ]}
              onPress={handleSave}
            >
              <Text style={styles.saveBtnText}>儲存</Text>
            </Pressable>
          </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

export default AddBrewEntryModal;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff8f3" },
  content: { padding: 16, gap: 10 },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 22,
    fontWeight: "800",
    color: "#3d2415",
    marginRight: 12,
  },
  closeText: { fontSize: 28, color: "#8a4b2f", lineHeight: 32 },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#4a2f20",
    marginTop: 4,
  },
  helperText: {
    fontSize: 12,
    color: "#8b7368",
    lineHeight: 18,
  },
  input: {
    borderWidth: 1,
    borderColor: "#f0dfd2",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: "#3d2415",
    backgroundColor: "#ffffff",
  },
  prefillCard: {
    backgroundColor: "#f6eee6",
    borderRadius: 12,
    padding: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: "#ead6c8",
  },
  prefillEyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#8b7368",
  },
  prefillTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#4a2f20",
  },
  prefillText: {
    fontSize: 12,
    lineHeight: 18,
    color: "#7a5b4c",
  },

  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d4b8a8",
    backgroundColor: "#f8f0e8",
  },
  chipActive: { backgroundColor: "#8a4b2f", borderColor: "#8a4b2f" },
  chipText: { fontSize: 13, color: "#7a4a2a" },
  chipTextActive: { color: "#ffffff", fontWeight: "700" },

  row: { flexDirection: "row", gap: 10 },
  rowStack: { flexDirection: "column", gap: 4 },
  halfField: { flex: 1 },

  timeRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  timeRowStack: { flexWrap: "wrap", rowGap: 10 },
  timeInput: { width: 60, textAlign: "center" },
  timeSep: { fontSize: 14, color: "#8b7368" },

  starsRow: { flexDirection: "row", gap: 8 },
  star: { fontSize: 32, color: "#d4c4b4" },
  starFilled: { color: "#e9a96c" },

  notesInput: { minHeight: 80, textAlignVertical: "top" },

  buttonsRow: { flexDirection: "row", gap: 10, marginTop: 8 },
  buttonsRowStack: { flexDirection: "column" },
  btn: { flex: 1, borderRadius: 12, paddingVertical: 12, alignItems: "center" },
  cancelBtn: { backgroundColor: "#edd8c8" },
  cancelBtnText: { fontSize: 15, fontWeight: "700", color: "#5c3c2d" },
  saveBtn: { backgroundColor: "#8a4b2f" },
  saveBtnText: { fontSize: 15, fontWeight: "700", color: "#ffffff" },
  pressed: { opacity: 0.72 },
});
