import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

export type TastingScores = {
  aroma: number;
  sweet: number;
  acidity: number;
  bitter: number;
  body: number;
};

type Props = {
  scores: TastingScores;
  onScoresChange: (scores: TastingScores) => void;
  readonly?: boolean;
  size?: "small" | "large";
};

type Dimension = {
  key: keyof TastingScores;
  label: string;
  color: string;
};

const DIMS: Dimension[] = [
  { key: "aroma", label: "香氣", color: "#e67e22" },
  { key: "sweet", label: "甜度", color: "#e74c3c" },
  { key: "acidity", label: "酸質", color: "#f1c40f" },
  { key: "bitter", label: "苦味", color: "#8e6e53" },
  { key: "body", label: "醇厚", color: "#2ecc71" },
];

const MAX = 5;

function DotRow({
  dim,
  value,
  onSet,
  readonly,
}: {
  dim: Dimension;
  value: number;
  onSet: (v: number) => void;
  readonly: boolean;
}) {
  return (
    <View style={styles.dimRow}>
      <Text style={[styles.dimLabel, { color: dim.color }]}>{dim.label}</Text>
      <View style={styles.dotsContainer}>
        {Array.from({ length: MAX }, (_, i) => {
          const filled = i < value;
          return (
            <Pressable
              key={i}
              onPress={() => {
                if (readonly) return;
                onSet(i + 1 === value ? 0 : i + 1);
              }}
              hitSlop={4}
              accessibilityRole="button"
              accessibilityLabel={`${dim.label} 評分 ${i + 1} 分`}
            >
              <View
                style={[
                  styles.dot,
                  filled
                    ? { backgroundColor: dim.color }
                    : { borderColor: "#e0d5cc", borderWidth: 1.5 },
                ]}
              />
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.dimValue}>{value.toFixed(0)}</Text>
    </View>
  );
}

function MiniBar({ dim, value }: { dim: Dimension; value: number }) {
  const pct = (value / MAX) * 100;
  return (
    <View style={styles.miniRow}>
      <View style={styles.miniTrack}>
        <View
          style={[
            styles.miniFill,
            { width: `${pct}%`, backgroundColor: dim.color },
          ]}
        />
      </View>
    </View>
  );
}

export function TastingRadar({
  scores,
  onScoresChange,
  readonly = false,
  size = "large",
}: Props) {
  const total = DIMS.reduce((s, d) => s + scores[d.key], 0);

  if (size === "small") {
    return (
      <View style={styles.smallContainer}>
        {DIMS.map((dim) => (
          <MiniBar key={dim.key} dim={dim} value={scores[dim.key]} />
        ))}
      </View>
    );
  }

  const handleSet = (key: keyof TastingScores, v: number) => {
    onScoresChange({ ...scores, [key]: v });
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>品嘗評分</Text>
        <Text style={styles.totalText}>{total}/{MAX * DIMS.length}</Text>
      </View>

      {/* Bar chart */}
      <View style={styles.barChart}>
        {DIMS.map((dim) => {
          const pct = (scores[dim.key] / MAX) * 100;
          return (
            <View key={dim.key} style={styles.barRow}>
              <Text style={[styles.barLabel, { color: dim.color }]}>
                {dim.label}
              </Text>
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${pct}%`,
                      backgroundColor: dim.color,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>

      {/* Dot selectors */}
      {DIMS.map((dim) => (
        <DotRow
          key={dim.key}
          dim={dim}
          value={scores[dim.key]}
          onSet={(v) => handleSet(dim.key, v)}
          readonly={readonly}
        />
      ))}
    </View>
  );
}

export default TastingRadar;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f0e0d0",
    padding: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
    color: "#3d2415",
  },
  totalText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#8b7368",
  },

  // Bar chart
  barChart: {
    gap: 6,
    marginBottom: 4,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  barLabel: {
    width: 30,
    fontSize: 11,
    fontWeight: "600",
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: "rgba(0,0,0,0.06)",
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
  },

  // Dot rows
  dimRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dimLabel: {
    width: 30,
    fontSize: 13,
    fontWeight: "700",
  },
  dotsContainer: {
    flexDirection: "row",
    gap: 8,
    flex: 1,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  dimValue: {
    width: 20,
    textAlign: "right",
    fontSize: 13,
    fontWeight: "600",
    color: "#5d3f31",
  },

  // Small mode
  smallContainer: {
    gap: 3,
    height: 60,
    justifyContent: "center",
  },
  miniRow: {
    height: 8,
  },
  miniTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(0,0,0,0.06)",
    overflow: "hidden",
  },
  miniFill: {
    height: "100%",
    borderRadius: 3,
  },
});
