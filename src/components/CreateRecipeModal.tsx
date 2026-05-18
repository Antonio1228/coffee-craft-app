import React, { useCallback, useEffect, useState } from "react";
import {
  Modal,
  PixelRatio,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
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
import { Level, Method, Recipe } from "../types";
import { showFormAlert } from "../lib/feedback";
import { getListBottomPadding } from "../lib/safeArea";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const METHODS: Method[] = ["手沖", "浸泡", "義式", "奶咖", "特調"];
const LEVELS: Level[] = ["新手", "中階", "進階"];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (recipe: Omit<Recipe, "id">) => void;
  editingRecipe?: Recipe | null;
};

// ---------------------------------------------------------------------------
// Default form state factory
// ---------------------------------------------------------------------------

const defaultFormState = () => ({
  name: "",
  method: "手沖" as Method,
  level: "新手" as Level,
  minutes: "",
  description: "",
  grind: "",
  waterTemp: "",
  baseCoffeeG: "",
  baseWaterMl: "",
  baseMilkMl: "",
  equipment: [] as string[],
  steps: [] as string[],
  tags: [] as string[],
  tips: "",
});

type FormState = ReturnType<typeof defaultFormState>;

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const CreateRecipeModal: React.FC<Props> = ({
  visible,
  onClose,
  onSave,
  editingRecipe,
}) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompactLayout = width < 390 || PixelRatio.getFontScale() > 1.15;
  const contentBottomPadding = getListBottomPadding(insets.bottom);

  const [form, setForm] = useState<FormState>(defaultFormState());

  // Dynamic list input buffers
  const [equipmentInput, setEquipmentInput] = useState("");
  const [stepInput, setStepInput] = useState("");
  const [tagInput, setTagInput] = useState("");

  // ---------------------------------------------------------------------------
  // Populate form when editing or reset when creating new
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (visible) {
      if (editingRecipe) {
        setForm({
          name: editingRecipe.name,
          method: editingRecipe.method,
          level: editingRecipe.level,
          minutes: String(editingRecipe.minutes),
          description: editingRecipe.description,
          grind: editingRecipe.grind,
          waterTemp: editingRecipe.waterTemp,
          baseCoffeeG: String(editingRecipe.baseCoffeeG),
          baseWaterMl: String(editingRecipe.baseWaterMl),
          baseMilkMl:
            editingRecipe.baseMilkMl !== undefined
              ? String(editingRecipe.baseMilkMl)
              : "",
          equipment: [...editingRecipe.equipment],
          steps: [...editingRecipe.steps],
          tags: [...editingRecipe.tags],
          tips: editingRecipe.tips,
        });
      } else {
        setForm(defaultFormState());
      }
      setEquipmentInput("");
      setStepInput("");
      setTagInput("");
    }
  }, [visible, editingRecipe]);

  // ---------------------------------------------------------------------------
  // Field helpers
  // ---------------------------------------------------------------------------

  const setField = useCallback(
    <K extends keyof FormState>(key: K, value: FormState[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  // Equipment
  const addEquipment = useCallback(() => {
    const val = equipmentInput.trim();
    if (!val) return;
    setForm((prev) => ({ ...prev, equipment: [...prev.equipment, val] }));
    setEquipmentInput("");
  }, [equipmentInput]);

  const removeEquipment = useCallback((index: number) => {
    setForm((prev) => ({
      ...prev,
      equipment: prev.equipment.filter((_, i) => i !== index),
    }));
  }, []);

  // Steps
  const addStep = useCallback(() => {
    const val = stepInput.trim();
    if (!val) return;
    setForm((prev) => ({ ...prev, steps: [...prev.steps, val] }));
    setStepInput("");
  }, [stepInput]);

  const removeStep = useCallback((index: number) => {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.filter((_, i) => i !== index),
    }));
  }, []);

  // Tags
  const addTag = useCallback(() => {
    const val = tagInput.trim();
    if (!val) return;
    setForm((prev) => ({ ...prev, tags: [...prev.tags, val] }));
    setTagInput("");
  }, [tagInput]);

  const removeTag = useCallback((index: number) => {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.filter((_, i) => i !== index),
    }));
  }, []);

  // ---------------------------------------------------------------------------
  // Save handler with validation
  // ---------------------------------------------------------------------------

  const handleSave = useCallback(() => {
    if (!form.name.trim()) {
      showFormAlert("請先替這杯配方取一個名字。", "還差一點點");
      return;
    }
    if (!form.description.trim()) {
      showFormAlert("請補上一句這杯咖啡的風味或定位描述。", "還差一點點");
      return;
    }
    if (form.steps.length === 0) {
      showFormAlert("至少先加入一個沖煮步驟，這樣之後回來才知道怎麼做。", "還差一點點");
      return;
    }

    const recipe: Omit<Recipe, "id"> = {
      name: form.name.trim(),
      method: form.method,
      level: form.level,
      minutes: parseInt(form.minutes, 10) || 0,
      description: form.description.trim(),
      grind: form.grind.trim(),
      waterTemp: form.waterTemp.trim(),
      baseCoffeeG: parseFloat(form.baseCoffeeG) || 0,
      baseWaterMl: parseFloat(form.baseWaterMl) || 0,
      ...(form.baseMilkMl.trim() !== ""
        ? { baseMilkMl: parseFloat(form.baseMilkMl) || 0 }
        : {}),
      equipment: form.equipment,
      steps: form.steps,
      tags: form.tags,
      tips: form.tips.trim(),
    };

    onSave(recipe);
  }, [form, onSave]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <Modal
      animationType="slide"
      visible={visible}
      onRequestClose={onClose}
      statusBarTranslucent
      presentationStyle="fullScreen"
    >
      <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
        {/* ------------------------------------------------------------------ */}
        {/* Modal Header                                                        */}
        {/* ------------------------------------------------------------------ */}
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>
            {editingRecipe ? "編輯食譜" : "新增自訂食譜"}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>×</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: contentBottomPadding },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        >
          {/* ---------------------------------------------------------------- */}
          {/* 1. 名稱（必填）                                                    */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              名稱<Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={(v) => setField("name", v)}
              placeholder="例：我的祕傳手沖"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 2. 方法                                                           */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>方法</Text>
            <View style={styles.chipsRow}>
              {METHODS.map((m) => (
                <TouchableOpacity
                  key={m}
                style={[styles.chip, form.method === m && styles.chipActive]}
                  onPress={() => setField("method", m)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      form.method === m && styles.chipTextActive,
                    ]}
                  >
                    {m}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 3. 難度                                                           */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>難度</Text>
            <View style={styles.chipsRow}>
              {LEVELS.map((lv) => (
                <TouchableOpacity
                  key={lv}
                  style={[styles.chip, form.level === lv && styles.chipActive]}
                  onPress={() => setField("level", lv)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      form.level === lv && styles.chipTextActive,
                    ]}
                  >
                    {lv}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 4. 時間（分鐘）                                                   */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>時間（分鐘）</Text>
            <TextInput
              style={styles.input}
              value={form.minutes}
              onChangeText={(v) => setField("minutes", v)}
              keyboardType="numeric"
              placeholder="例：4"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 5. 描述（必填）                                                   */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              描述<Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={form.description}
              onChangeText={(v) => setField("description", v)}
              multiline
              textAlignVertical="top"
              placeholder="描述這份食譜的風味與特色..."
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 6. 研磨度                                                         */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>研磨度</Text>
            <TextInput
              style={styles.input}
              value={form.grind}
              onChangeText={(v) => setField("grind", v)}
              placeholder="例：中細研磨"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 7. 水溫                                                           */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>水溫</Text>
            <TextInput
              style={styles.input}
              value={form.waterTemp}
              onChangeText={(v) => setField("waterTemp", v)}
              placeholder="例：92-94°C"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 8. 咖啡豆（g）                                                    */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>咖啡豆（g）</Text>
            <TextInput
              style={styles.input}
              value={form.baseCoffeeG}
              onChangeText={(v) => setField("baseCoffeeG", v)}
              keyboardType="numeric"
              placeholder="例：15"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 9. 水量（ml）                                                     */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>水量（ml）</Text>
            <TextInput
              style={styles.input}
              value={form.baseWaterMl}
              onChangeText={(v) => setField("baseWaterMl", v)}
              keyboardType="numeric"
              placeholder="例：250"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 10. 牛奶（ml，選填）                                              */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>牛奶（ml，選填）</Text>
            <TextInput
              style={styles.input}
              value={form.baseMilkMl}
              onChangeText={(v) => setField("baseMilkMl", v)}
              keyboardType="numeric"
              placeholder="例：150"
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 11. 所需器具                                                      */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>所需器具</Text>
            {form.equipment.length > 0 && (
              <View style={styles.tagList}>
                {form.equipment.map((item, idx) => (
                  <View key={idx} style={styles.tagItem}>
                    <Text style={styles.tagItemText}>{item}</Text>
                    <TouchableOpacity
                      onPress={() => removeEquipment(idx)}
                      style={styles.tagRemoveBtn}
                    >
                      <Text style={styles.tagRemoveText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            <View style={[styles.inputRow, isCompactLayout && styles.inputRowStack]}>
              <TextInput
                style={[styles.input, styles.inputRowFlex]}
                value={equipmentInput}
                onChangeText={setEquipmentInput}
                placeholder="例：手沖壺"
                placeholderTextColor="#b0958a"
                underlineColorAndroid="transparent"
              />
              <TouchableOpacity style={styles.addBtn} onPress={addEquipment}>
                <Text style={styles.addBtnText}>新增</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 12. 沖煮步驟（必填：至少 1 步）                                    */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              沖煮步驟<Text style={styles.required}>*</Text>
            </Text>
            {form.steps.map((step, idx) => (
              <View key={idx} style={styles.stepRow}>
                <Text style={styles.stepIndex}>{idx + 1}</Text>
                <Text style={styles.stepText}>{step}</Text>
                <TouchableOpacity
                  onPress={() => removeStep(idx)}
                  style={styles.tagRemoveBtn}
                >
                  <Text style={styles.tagRemoveText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
            <View style={[styles.inputRow, isCompactLayout && styles.inputRowStack]}>
              <TextInput
                style={[styles.input, styles.inputRowFlex]}
                value={stepInput}
                onChangeText={setStepInput}
                placeholder="描述此步驟..."
                placeholderTextColor="#b0958a"
                underlineColorAndroid="transparent"
              />
              <TouchableOpacity style={styles.addBtn} onPress={addStep}>
                <Text style={styles.addBtnText}>新增步驟</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 13. 風味標籤                                                      */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>風味標籤</Text>
            {form.tags.length > 0 && (
              <View style={styles.tagList}>
                {form.tags.map((tag, idx) => (
                  <View key={idx} style={styles.tagItem}>
                    <Text style={styles.tagItemText}>{tag}</Text>
                    <TouchableOpacity
                      onPress={() => removeTag(idx)}
                      style={styles.tagRemoveBtn}
                    >
                      <Text style={styles.tagRemoveText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            <View style={[styles.inputRow, isCompactLayout && styles.inputRowStack]}>
              <TextInput
                style={[styles.input, styles.inputRowFlex]}
                value={tagInput}
                onChangeText={setTagInput}
                placeholder="例：果香、清爽"
                placeholderTextColor="#b0958a"
                underlineColorAndroid="transparent"
              />
              <TouchableOpacity style={styles.addBtn} onPress={addTag}>
                <Text style={styles.addBtnText}>新增</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 14. Barista 提示                                                  */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Barista 提示</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              value={form.tips}
              onChangeText={(v) => setField("tips", v)}
              multiline
              textAlignVertical="top"
              placeholder="分享你的沖煮秘訣..."
              placeholderTextColor="#b0958a"
              underlineColorAndroid="transparent"
            />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* 底部按鈕                                                          */}
          {/* ---------------------------------------------------------------- */}
          <View style={[styles.bottomBtns, isCompactLayout && styles.bottomBtnsStack]}>
            <TouchableOpacity
              style={[styles.bottomBtn, styles.cancelBtn]}
              onPress={onClose}
            >
              <Text style={styles.cancelBtnText}>取消</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.bottomBtn, styles.saveBtn]}
              onPress={handleSave}
            >
              <Text style={styles.saveBtnText}>儲存</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
};

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff8f3",
  },

  // Modal header (above scroll)
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0dfd2",
    backgroundColor: "#fff8f3",
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: "#4a2f20",
    marginRight: 10,
  },
  closeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  closeBtnText: {
    fontSize: 28,
    color: "#8a4b2f",
    lineHeight: 32,
  },

  scrollContent: {
    padding: 16,
    gap: 14,
  },

  // Field group
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#4a2f20",
  },
  required: {
    color: "#e05252",
    fontWeight: "700",
  },

  // Text input
  input: {
    borderWidth: 1,
    borderColor: "#f0dfd2",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: "#3f2618",
    backgroundColor: "#ffffff",
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: "top",
    paddingTop: 10,
  },

  // Chips row
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d4b8a8",
    backgroundColor: "#fff8f3",
  },
  chipActive: {
    backgroundColor: "#8a4b2f",
    borderColor: "#8a4b2f",
  },
  chipText: {
    fontSize: 14,
    color: "#8a4b2f",
  },
  chipTextActive: {
    color: "#ffffff",
    fontWeight: "700",
  },

  // Dynamic list: input row
  inputRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  inputRowStack: {
    flexDirection: "column",
    alignItems: "stretch",
  },
  inputRowFlex: {
    flex: 1,
    minWidth: 160,
  },
  addBtn: {
    backgroundColor: "#8a4b2f",
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 14,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  addBtnText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },

  // Tag chips (equipment / tags)
  tagList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tagItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f6e6d7",
    borderRadius: 16,
    paddingVertical: 4,
    paddingLeft: 12,
    paddingRight: 6,
    gap: 4,
  },
  tagItemText: {
    fontSize: 13,
    color: "#4a2f20",
  },
  tagRemoveBtn: {
    padding: 2,
  },
  tagRemoveText: {
    fontSize: 11,
    color: "#8a4b2f",
    fontWeight: "700",
  },

  // Step rows
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#f9efe7",
    borderRadius: 8,
    padding: 10,
    gap: 10,
  },
  stepIndex: {
    fontSize: 13,
    fontWeight: "700",
    color: "#7b523d",
    minWidth: 20,
    marginTop: 1,
  },
  stepText: {
    flex: 1,
    fontSize: 13,
    color: "#5d3f31",
    lineHeight: 20,
  },

  // Bottom buttons
  bottomBtns: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  bottomBtnsStack: {
    flexDirection: "column",
  },
  bottomBtn: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    minHeight: 44,
  },
  cancelBtn: {
    backgroundColor: "#f0dfd2",
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#8a4b2f",
  },
  saveBtn: {
    backgroundColor: "#8a4b2f",
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#ffffff",
  },
});

export default CreateRecipeModal;
