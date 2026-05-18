import React, { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, Vibration, View } from "react-native";

type Props = {
  steps: string[];
  totalMinutes: number;
};

const fmt = (sec: number): string => {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export function StepTimer({ steps, totalMinutes }: Props) {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [stepElapsed, setStepElapsed] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const [allDone, setAllDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTotalElapsed((p) => p + 1);
        setStepElapsed((p) => p + 1);
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const handleNext = () => {
    Vibration.vibrate(200);
    setCompleted((p) => [...p, currentStep]);
    if (currentStep >= steps.length - 1) {
      setIsRunning(false);
      setAllDone(true);
      return;
    }
    setCurrentStep((p) => p + 1);
    setStepElapsed(0);
  };

  const handleReset = () => {
    setIsRunning(false);
    setCurrentStep(0);
    setTotalElapsed(0);
    setStepElapsed(0);
    setCompleted([]);
    setAllDone(false);
  };

  const progress = steps.length > 0 ? ((completed.length) / steps.length) * 100 : 0;

  if (allDone) {
    return (
      <View style={styles.doneContainer}>
        <Text style={styles.doneEmoji}>🎉</Text>
        <Text style={styles.doneTitle}>沖煮完成！</Text>
        <Text style={styles.doneTime}>總時間 {fmt(totalElapsed)}</Text>
        <Text style={styles.doneSteps}>
          步驟完成 {steps.length}/{steps.length}
        </Text>
        <Pressable style={styles.resetBtn} onPress={handleReset} accessibilityRole="button" accessibilityLabel="重新開始沖煮">
          <Text style={styles.resetBtnText}>↺ 重新開始</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header: timer + progress */}
      <View style={styles.header}>
        <Text
          style={styles.timerBig}
          accessibilityLabel={`已經過 ${fmt(totalElapsed)}`}
          accessibilityRole="timer"
        >{fmt(totalElapsed)}</Text>
        <Text style={styles.stepProgress}>
          步驟 {currentStep + 1}/{steps.length}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.trackOuter}>
        <View style={[styles.trackFill, { width: `${progress}%` }]} />
      </View>

      {/* Steps list */}
      <View style={styles.stepsList}>
        {steps.map((step, idx) => {
          const isDone = completed.includes(idx);
          const isCurrent = idx === currentStep;
          const isPending = !isDone && !isCurrent;

          if (isDone) {
            return (
              <View key={idx} style={styles.stepDone}>
                <Text style={styles.stepDoneCheck}>✓</Text>
                <Text style={styles.stepDoneText}>{step}</Text>
              </View>
            );
          }

          if (isCurrent) {
            return (
              <View key={idx} style={styles.stepCurrent}>
                <View style={styles.stepCurrentHeader}>
                  <Text style={styles.stepCurrentLabel}>📌 目前步驟</Text>
                  <Text style={styles.stepCurrentTimer}>
                    ⏱ {fmt(stepElapsed)}
                  </Text>
                </View>
                <Text style={styles.stepCurrentNum}>
                  {idx + 1}. {step}
                </Text>
                {isRunning && (
                  <Pressable
                    style={({ pressed }) => [
                      styles.nextBtn,
                      pressed && styles.pressed,
                    ]}
                    onPress={handleNext}
                    accessibilityRole="button"
                    accessibilityLabel="下一步"
                  >
                    <Text style={styles.nextBtnText}>
                      {idx >= steps.length - 1 ? "✓ 完成" : "▶ 下一步"}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          }

          // pending
          return (
            <View key={idx} style={styles.stepPending}>
              <Text style={styles.stepPendingDot}>○</Text>
              <Text style={styles.stepPendingText}>
                {idx + 1}. {step}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <Pressable
          style={({ pressed }) => [
            styles.controlBtn,
            isRunning ? styles.controlPause : styles.controlStart,
            pressed && styles.pressed,
          ]}
          onPress={() => setIsRunning((p) => !p)}
          accessibilityRole="button"
          accessibilityLabel={isRunning ? "暫停計時" : "開始計時"}
        >
          <Text style={styles.controlBtnText}>
            {isRunning ? "⏸ 暫停" : "▶ 開始"}
          </Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.controlBtn,
            styles.controlReset,
            pressed && styles.pressed,
          ]}
          onPress={handleReset}
          accessibilityRole="button"
          accessibilityLabel="重設計時器"
        >
          <Text style={styles.controlBtnText}>↺ 重設</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default StepTimer;

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  timerBig: {
    fontSize: 48,
    fontWeight: "900",
    color: "#3d2415",
    fontVariant: ["tabular-nums"],
  },
  stepProgress: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8b7368",
  },

  // Progress bar
  trackOuter: {
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(0,0,0,0.08)",
    overflow: "hidden",
  },
  trackFill: {
    height: "100%",
    borderRadius: 3,
    backgroundColor: "#e9a96c",
  },

  // Steps
  stepsList: {
    gap: 8,
  },
  stepDone: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  stepDoneCheck: {
    fontSize: 16,
    fontWeight: "800",
    color: "#4caf50",
    width: 20,
  },
  stepDoneText: {
    flex: 1,
    fontSize: 14,
    color: "#4a7a58",
    textDecorationLine: "line-through",
  },

  stepCurrent: {
    backgroundColor: "#ffffff",
    borderLeftWidth: 3,
    borderLeftColor: "#e9a96c",
    borderRadius: 12,
    padding: 14,
    gap: 10,
    shadowColor: "#4a3127",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  stepCurrentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  stepCurrentLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#e9a96c",
  },
  stepCurrentTimer: {
    fontSize: 14,
    fontWeight: "700",
    color: "#3d2415",
    fontVariant: ["tabular-nums"],
  },
  stepCurrentNum: {
    fontSize: 15,
    fontWeight: "600",
    color: "#3d2415",
    lineHeight: 22,
  },

  stepPending: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f0e8",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 8,
  },
  stepPendingDot: {
    fontSize: 14,
    color: "#c0a898",
    width: 20,
  },
  stepPendingText: {
    flex: 1,
    fontSize: 14,
    color: "#8b7368",
  },

  // Buttons
  nextBtn: {
    backgroundColor: "#8a4b2f",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  nextBtnText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
  },

  controls: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  controlBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  controlStart: {
    backgroundColor: "#3d2415",
  },
  controlPause: {
    backgroundColor: "#c07a50",
  },
  controlReset: {
    backgroundColor: "#b0a098",
  },
  controlBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },

  // Done screen
  doneContainer: {
    alignItems: "center",
    paddingVertical: 24,
    gap: 8,
  },
  doneEmoji: {
    fontSize: 48,
    marginBottom: 4,
  },
  doneTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#3d2415",
  },
  doneTime: {
    fontSize: 32,
    fontWeight: "900",
    color: "#e9a96c",
    fontVariant: ["tabular-nums"],
  },
  doneSteps: {
    fontSize: 14,
    color: "#8b7368",
  },
  resetBtn: {
    marginTop: 12,
    backgroundColor: "#3d2415",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  resetBtnText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },

  pressed: {
    opacity: 0.72,
  },
});
