import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Modal,
  PixelRatio,
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  useWindowDimensions,
} from "react-native";
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { Recipe } from "../types";
import { EquipmentInfo, getEquipmentInfo } from "../data/equipmentImages";
import { StepTimer } from "./StepTimer";
import {
  getListBottomPadding,
  getModalBottomPadding,
  getModalTopPadding,
} from "../lib/safeArea";

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

const formatMinutes = (minutes: number): string => {
  if (minutes < 60) return `${minutes} 分鐘`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} 小時` : `${h} 小時 ${m} 分`;
};

const METHOD_ICON: Record<string, string> = {
  手沖: "☕",
  浸泡: "🫖",
  義式: "🔩",
  奶咖: "🥛",
  特調: "✨",
};

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

type Props = {
  recipe: Recipe | null;
  onClose: () => void;
  note: string;
  onNoteChange: (text: string) => void;
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const RecipeModal: React.FC<Props> = ({ recipe, onClose, note, onNoteChange }) => {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompactLayout = width < 390 || PixelRatio.getFontScale() > 1.1;
  const contentBottomPadding = getListBottomPadding(insets.bottom);
  const equipmentModalTopPadding = getModalTopPadding(insets.top);
  const equipmentModalBottomPadding = getModalBottomPadding(insets.bottom);

  const [servings, setServings] = useState<number>(1);
  const [checkedSteps, setCheckedSteps] = useState<number[]>([]);
  const [showNoteInput, setShowNoteInput] = useState<boolean>(false);
  const [selectedEquipment, setSelectedEquipment] = useState<{
    name: string;
    info: EquipmentInfo;
  } | null>(null);

  // Reset all state whenever the recipe changes
  useEffect(() => {
    setServings(1);
    setCheckedSteps([]);
    setShowNoteInput(false);
    setSelectedEquipment(null);
  }, [recipe]);

  if (!recipe) return null;

  // ---------------------------------------------------------------------------
  // Derived values
  // ---------------------------------------------------------------------------

  const coffeG = Math.round(recipe.baseCoffeeG * servings);
  const waterMl = Math.round(recipe.baseWaterMl * servings);
  const milkMl =
    recipe.baseMilkMl !== undefined
      ? Math.round(recipe.baseMilkMl * servings)
      : undefined;

  const allDone =
    recipe.steps.length > 0 && checkedSteps.length === recipe.steps.length;

  const methodIcon = METHOD_ICON[recipe.method] ?? "☕";
  const classifiedEquipment = recipe.equipment.reduce(
    (acc, item) => {
      const info = getEquipmentInfo(item);
      if (info.category === "ingredient") {
        acc.ingredients.push({ name: item, info });
      } else {
        acc.tools.push({ name: item, info });
      }
      return acc;
    },
    {
      tools: [] as { name: string; info: EquipmentInfo }[],
      ingredients: [] as { name: string; info: EquipmentInfo }[],
    }
  );

  // ---------------------------------------------------------------------------
  // Handlers
  // ---------------------------------------------------------------------------

  const toggleStep = (index: number) => {
    setCheckedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <Modal
      animationType="slide"
      visible={!!recipe}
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
          {/* Header                                                            */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.headerMethodTag}>
                {methodIcon} {recipe.method}
              </Text>
              <Text style={styles.recipeName} numberOfLines={2}>
                {recipe.name}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeBtnText}>×</Text>
            </Pressable>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* Description                                                       */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.descriptionBox}>
            <Text style={styles.description}>{recipe.description}</Text>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* Info Grid                                                         */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.infoGrid}>
            <View
              style={[
                styles.infoCell,
                styles.infoCellGrind,
                isCompactLayout && styles.infoCellFull,
              ]}
            >
              <Text style={styles.infoCellLabel}>⚙️ 研磨</Text>
              <Text style={styles.infoCellValue}>{recipe.grind}</Text>
            </View>
            <View
              style={[
                styles.infoCell,
                styles.infoCellTemp,
                isCompactLayout && styles.infoCellFull,
              ]}
            >
              <Text style={styles.infoCellLabel}>🌡️ 水溫</Text>
              <Text style={styles.infoCellValue}>{recipe.waterTemp}</Text>
            </View>
            <View
              style={[
                styles.infoCell,
                styles.infoCellTime,
                isCompactLayout && styles.infoCellFull,
              ]}
            >
              <Text style={styles.infoCellLabel}>⏱ 時間</Text>
              <Text style={styles.infoCellValue}>
                {formatMinutes(recipe.minutes)}
              </Text>
            </View>
            <View
              style={[
                styles.infoCell,
                styles.infoCellLevel,
                isCompactLayout && styles.infoCellFull,
              ]}
            >
              <Text style={styles.infoCellLabel}>📊 難度</Text>
              <Text style={styles.infoCellValue}>{recipe.level}</Text>
            </View>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* Servings                                                          */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>份量調整</Text>
            <View style={styles.chipsRow}>
              {[1, 2, 3, 4].map((n) => (
                <Pressable
                  key={n}
                  style={[styles.chip, servings === n && styles.chipActive]}
                  onPress={() => setServings(n)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      servings === n && styles.chipTextActive,
                    ]}
                  >
                    {n} 杯
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.servingCalc}>
              咖啡豆 {coffeG}g / 水 {waterMl}ml
              {milkMl !== undefined ? ` / 牛奶 ${milkMl}ml` : ""}
            </Text>
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* Equipment                                                         */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>所需器具</Text>
            <Text style={styles.sectionHint}>點照片可以放大，也能先看常見替代品。</Text>
            <View style={styles.equipmentGrid}>
              {classifiedEquipment.tools.map(({ name, info }, idx) => (
                <EquipmentCard
                  key={`${name}-${idx}`}
                  name={name}
                  info={info}
                  onPress={() => setSelectedEquipment({ name, info })}
                />
              ))}
            </View>
            {classifiedEquipment.ingredients.length > 0 && (
              <View style={styles.ingredientsSection}>
                <Text style={styles.subsectionTitle}>材料與配件</Text>
                <View style={styles.ingredientsWrap}>
                  {classifiedEquipment.ingredients.map(({ name, info }, idx) => (
                    <Pressable
                      key={`${name}-${idx}`}
                      style={styles.ingredientChip}
                      onPress={() => setSelectedEquipment({ name, info })}
                    >
                      <Text style={styles.ingredientChipTitle}>
                        {info.emoji} {name}
                      </Text>
                      <Text style={styles.ingredientChipText} numberOfLines={2}>
                        {info.description}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* Steps                                                             */}
          {/* ---------------------------------------------------------------- */}
          <View>
            <Text style={[styles.sectionTitle, styles.stepsHeading]}>
              沖煮步驟
            </Text>
            {recipe.steps.map((step, idx) => {
              const done = checkedSteps.includes(idx);
              return (
                <Pressable
                  key={idx}
                  style={[styles.stepRow, done && styles.stepRowDone]}
                  onPress={() => toggleStep(idx)}
                >
                  <View style={[styles.stepBadge, done && styles.stepBadgeDone]}>
                    <Text style={styles.stepBadgeText}>
                      {done ? "✓" : idx + 1}
                    </Text>
                  </View>
                  <Text style={[styles.stepText, done && styles.stepTextDone]}>
                    {step}
                  </Text>
                </Pressable>
              );
            })}
            {allDone && (
              <View style={styles.allDoneBox}>
                <Text style={styles.allDoneEmoji}>🎉</Text>
                <Text style={styles.allDoneText}>太棒了！全部步驟完成！</Text>
              </View>
            )}
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* Guided Timer                                                      */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>步驟引導計時器</Text>
            <StepTimer steps={recipe.steps} totalMinutes={recipe.minutes} />
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* Personal Note                                                     */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.section}>
            <View style={styles.noteHeader}>
              <Text style={styles.sectionTitle}>✍️ 我的筆記</Text>
              <Pressable onPress={() => setShowNoteInput((prev) => !prev)}>
                <Text style={styles.noteEditBtn}>編輯</Text>
              </Pressable>
            </View>
            {showNoteInput ? (
              <TextInput
                style={styles.noteInput}
                value={note}
                onChangeText={onNoteChange}
                multiline
                placeholder="在這裡記錄你的沖煮心得..."
                placeholderTextColor="#b0958a"
                textAlignVertical="top"
                underlineColorAndroid="transparent"
              />
            ) : (
              <Text style={note ? styles.noteContent : styles.notePlaceholder}>
                {note || "尚未記錄任何筆記..."}
              </Text>
            )}
          </View>

          {/* ---------------------------------------------------------------- */}
          {/* Barista Tips                                                      */}
          {/* ---------------------------------------------------------------- */}
          <View style={styles.tipsBox}>
            <Text style={styles.tipsEmoji}>🌟</Text>
            <View style={styles.tipsRight}>
              <Text style={styles.tipsLabel}>Barista 提示</Text>
              <Text style={styles.tipsText}>{recipe.tips}</Text>
            </View>
          </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      </SafeAreaProvider>

      <Modal
        visible={!!selectedEquipment}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedEquipment(null)}
      >
        <Pressable
          style={[
            styles.equipmentModalBackdrop,
            {
              paddingTop: equipmentModalTopPadding,
              paddingBottom: equipmentModalBottomPadding,
            },
          ]}
          onPress={() => setSelectedEquipment(null)}
        >
          <Pressable style={styles.equipmentModalCard} onPress={() => undefined}>
            {selectedEquipment && (
              <>
                <View style={styles.equipmentModalImageWrap}>
                  {selectedEquipment.info.source ? (
                    <Image
                      source={selectedEquipment.info.source}
                      style={styles.equipmentModalImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.equipmentModalFallback}>
                      <Text style={styles.equipmentModalEmoji}>
                        {selectedEquipment.info.emoji}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.equipmentModalTitle}>
                  {selectedEquipment.info.emoji} {selectedEquipment.name}
                </Text>
                <Text style={styles.equipmentModalBody}>
                  {selectedEquipment.info.description}
                </Text>
                {selectedEquipment.info.alternatives?.length ? (
                  <View style={styles.equipmentModalAltBox}>
                    <Text style={styles.equipmentModalAltTitle}>常見替代品</Text>
                    {selectedEquipment.info.alternatives.map((item, index) => (
                      <Text key={`${item}-${index}`} style={styles.equipmentModalAltText}>
                        • {item}
                      </Text>
                    ))}
                  </View>
                ) : null}
                <Pressable
                  style={styles.equipmentModalButton}
                  onPress={() => setSelectedEquipment(null)}
                >
                  <Text style={styles.equipmentModalButtonText}>知道了</Text>
                </Pressable>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </Modal>
  );
};

function EquipmentCard({
  name,
  info,
  onPress,
}: {
  name: string;
  info: EquipmentInfo;
  onPress: () => void;
}) {
  const [imageReady, setImageReady] = useState(!info.source);

  return (
    <Pressable style={styles.equipmentCard} onPress={onPress}>
      <View style={styles.equipmentPhotoWrap}>
        {info.source ? (
          <>
            <Image
              source={info.source}
              style={styles.equipmentPhoto}
              resizeMode="cover"
              onLoadEnd={() => setImageReady(true)}
            />
            {!imageReady && (
              <View style={styles.equipmentSkeleton}>
                <View style={styles.equipmentSkeletonCircle} />
                <ActivityIndicator size="small" color="#8a4b2f" />
              </View>
            )}
          </>
        ) : (
          <View style={styles.equipmentFallback}>
            <Text style={styles.equipmentFallbackEmoji}>{info.emoji}</Text>
          </View>
        )}
        <View
          style={[
            styles.equipmentBadge,
            info.tint === "dark" && styles.equipmentBadgeDark,
          ]}
        >
          <Text style={styles.equipmentBadgeText}>{info.emoji}</Text>
        </View>
      </View>
      <Text style={styles.equipmentName} numberOfLines={2}>
        {name}
      </Text>
      <Text style={styles.equipmentPurpose} numberOfLines={2}>
        {info.description}
      </Text>
      {info.alternatives?.[0] ? (
        <Text style={styles.equipmentAltInline} numberOfLines={2}>
          替代：{info.alternatives[0]}
        </Text>
      ) : null}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fdf8f3",
  },
  scrollContent: {
    gap: 16,
  },

  // ── Header ──────────────────────────────────────────────────────────────
  header: {
    backgroundColor: "#3d2415",
    paddingHorizontal: 18,
    paddingVertical: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  headerMethodTag: {
    fontSize: 12,
    color: "rgba(255,255,255,0.65)",
    marginBottom: 6,
  },
  recipeName: {
    flexShrink: 1,
    fontSize: 26,
    fontWeight: "800",
    color: "#fff5ee",
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    borderRadius: 22,
    padding: 8,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtnText: {
    fontSize: 20,
    color: "#ffffff",
    lineHeight: 24,
  },

  // ── Description ─────────────────────────────────────────────────────────
  descriptionBox: {
    marginHorizontal: 16,
    backgroundColor: "#f5ede3",
    borderRadius: 10,
    borderLeftWidth: 3,
    borderLeftColor: "#d4822a",
    padding: 12,
  },
  description: {
    fontSize: 14,
    color: "#5a3a25",
    lineHeight: 22,
  },

  // ── Info Grid ────────────────────────────────────────────────────────────
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingHorizontal: 16,
  },
  infoCell: {
    width: "48%",
    borderRadius: 12,
    padding: 10,
  },
  infoCellFull: {
    width: "100%",
  },
  infoCellGrind: { backgroundColor: "#fdf0e3" },
  infoCellTemp:  { backgroundColor: "#e8f5f2" },
  infoCellTime:  { backgroundColor: "#f0ebff" },
  infoCellLevel: { backgroundColor: "#faeaea" },
  infoCellLabel: {
    fontSize: 11,
    color: "#9e7d6e",
    marginBottom: 4,
  },
  infoCellValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2a1a0e",
  },

  // ── Section wrapper ──────────────────────────────────────────────────────
  section: {
    marginHorizontal: 16,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#f0e0d0",
    padding: 16,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#3d2415",
    marginBottom: 10,
  },
  sectionHint: {
    fontSize: 12,
    lineHeight: 18,
    color: "#8b7368",
    marginTop: -4,
    marginBottom: 4,
  },

  // ── Servings chips ───────────────────────────────────────────────────────
  chipsRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#d4b8a8",
    backgroundColor: "#f8f0e8",
  },
  chipActive: {
    backgroundColor: "#3d2415",
    borderColor: "#3d2415",
  },
  chipText: {
    fontSize: 14,
    color: "#7a4a2a",
  },
  chipTextActive: {
    color: "#ffffff",
    fontWeight: "700",
  },
  servingCalc: {
    fontSize: 14,
    color: "#5d3f31",
    fontWeight: "600",
  },

  // ── Equipment ────────────────────────────────────────────────────────────
  equipmentGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  equipmentCard: {
    width: "48%",
    gap: 8,
  },
  equipmentPhotoWrap: {
    height: 104,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#f6eee7",
    borderWidth: 1,
    borderColor: "#ecdccc",
    position: "relative",
  },
  equipmentPhoto: {
    width: "100%",
    height: "100%",
  },
  equipmentSkeleton: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#f3e8de",
  },
  equipmentSkeletonCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#eadbce",
  },
  equipmentFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f3e8de",
  },
  equipmentFallbackEmoji: {
    fontSize: 34,
  },
  equipmentBadge: {
    position: "absolute",
    left: 8,
    top: 8,
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 245, 238, 0.92)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  equipmentBadgeDark: {
    backgroundColor: "rgba(61, 36, 21, 0.85)",
  },
  equipmentBadgeText: {
    fontSize: 14,
  },
  equipmentName: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "700",
    color: "#4a3020",
  },
  equipmentPurpose: {
    fontSize: 12,
    lineHeight: 18,
    color: "#8b7368",
  },
  equipmentAltInline: {
    fontSize: 11,
    lineHeight: 17,
    color: "#9b7b69",
  },
  ingredientsSection: {
    marginTop: 8,
    gap: 10,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#5f3b2a",
  },
  ingredientsWrap: {
    gap: 10,
  },
  ingredientChip: {
    borderRadius: 14,
    padding: 12,
    backgroundColor: "#f8efe7",
    borderWidth: 1,
    borderColor: "#ebddd0",
    gap: 4,
  },
  ingredientChipTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#4a3020",
  },
  ingredientChipText: {
    fontSize: 12,
    lineHeight: 18,
    color: "#8b7368",
  },
  equipmentModalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(26, 15, 10, 0.74)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  equipmentModalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff8f3",
    borderRadius: 22,
    padding: 18,
    gap: 14,
  },
  equipmentModalImageWrap: {
    height: 240,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#f6eee7",
  },
  equipmentModalImage: {
    width: "100%",
    height: "100%",
  },
  equipmentModalFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f3e8de",
  },
  equipmentModalEmoji: {
    fontSize: 64,
  },
  equipmentModalTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#3d2415",
  },
  equipmentModalBody: {
    fontSize: 14,
    lineHeight: 22,
    color: "#6d4f40",
  },
  equipmentModalAltBox: {
    gap: 6,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#f7eee5",
  },
  equipmentModalAltTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#5a3828",
  },
  equipmentModalAltText: {
    fontSize: 13,
    lineHeight: 20,
    color: "#7d5f4f",
  },
  equipmentModalButton: {
    alignSelf: "flex-end",
    backgroundColor: "#8a4b2f",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  equipmentModalButtonText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
  },

  // ── Steps ────────────────────────────────────────────────────────────────
  stepsHeading: {
    marginBottom: 0,
    paddingHorizontal: 16,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#fdf0e5",
    borderRadius: 10,
    padding: 12,
    marginHorizontal: 16,
    marginBottom: 10,
    gap: 12,
  },
  stepRowDone: {
    backgroundColor: "#e8f5e9",
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#8a4b2f",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  stepBadgeDone: {
    backgroundColor: "#4caf50",
  },
  stepBadgeText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#ffffff",
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: "#4a3020",
    lineHeight: 21,
  },
  stepTextDone: {
    textDecorationLine: "line-through",
    color: "#4a7a58",
  },
  allDoneBox: {
    marginHorizontal: 16,
    backgroundColor: "#d6edd9",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  allDoneEmoji: {
    fontSize: 28,
    marginBottom: 6,
  },
  allDoneText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#2d5a3d",
  },

  // ── Timer ────────────────────────────────────────────────────────────────
  timerDivider: {
    height: 1,
    backgroundColor: "#e9d5c5",
    marginVertical: 4,
  },
  timerDisplay: {
    fontSize: 56,
    fontWeight: "900",
    color: "#3d2415",
    textAlign: "center",
    fontVariant: ["tabular-nums"],
    marginVertical: 4,
  },
  timerBtns: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  timerBtnsStack: {
    flexDirection: "column",
  },
  timerBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  timerBtnStart: {
    backgroundColor: "#3d2415",
  },
  timerBtnPause: {
    backgroundColor: "#c07a50",
  },
  timerBtnReset: {
    backgroundColor: "#b0a098",
  },
  timerBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },

  // ── Note ─────────────────────────────────────────────────────────────────
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: -4,
  },
  noteEditBtn: {
    fontSize: 14,
    color: "#c97a2f",
    fontWeight: "600",
  },
  noteInput: {
    borderWidth: 1.5,
    borderColor: "#e9c9a8",
    borderRadius: 10,
    padding: 10,
    minHeight: 90,
    textAlignVertical: "top",
    fontSize: 14,
    color: "#4a3020",
    backgroundColor: "#fff9f4",
    lineHeight: 22,
  },
  noteContent: {
    fontSize: 14,
    color: "#4a3020",
    lineHeight: 22,
  },
  notePlaceholder: {
    fontSize: 14,
    color: "#b0958a",
    fontStyle: "italic",
  },

  // ── Barista Tips ─────────────────────────────────────────────────────────
  tipsBox: {
    marginHorizontal: 16,
    backgroundColor: "#3d2415",
    borderRadius: 12,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  tipsEmoji: {
    fontSize: 24,
  },
  tipsRight: {
    flex: 1,
  },
  tipsLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.6)",
    marginBottom: 4,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  tipsText: {
    fontSize: 14,
    color: "#f5ddc5",
    lineHeight: 22,
  },
});

export default RecipeModal;
