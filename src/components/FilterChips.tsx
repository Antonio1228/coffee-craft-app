import React from "react";
import {
  ScrollView,
  View,
  Pressable,
  Text,
  StyleSheet,
} from "react-native";

type Props = {
  filters: readonly string[];
  active: string;
  onSelect: (filter: string) => void;
};

const METHOD_EMOJI: Record<string, string> = {
  全部: "🍃",
  手沖: "☕",
  浸泡: "🫗",
  義式: "⚡",
  奶咖: "🥛",
  特調: "🍹",
};

function getMethodEmoji(method: string): string {
  return METHOD_EMOJI[method] ?? "☕";
}

export function FilterChips({ filters, active, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      style={styles.scroll}
    >
      {filters.map((filter) => {
        const isActive = filter === active;
        return (
          <Pressable
            key={filter}
            onPress={() => onSelect(filter)}
            style={({ pressed }) => [
              styles.chip,
              isActive ? styles.chipActive : styles.chipInactive,
              pressed && !isActive && styles.chipPressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={`篩選 ${filter}`}
            accessibilityState={{ selected: isActive }}
          >
            <Text style={styles.emoji}>{getMethodEmoji(filter)}</Text>
            <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
              {filter}
            </Text>
            {isActive && <View style={styles.activeDot} />}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export default FilterChips;

const styles = StyleSheet.create({
  scroll: {
    flexShrink: 0,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 5,
  },
  chipInactive: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: "#5f4a3a",
  },
  chipActive: {
    backgroundColor: "#e9a96c",
    borderWidth: 0,
  },
  chipPressed: {
    opacity: 0.75,
  },
  emoji: {
    fontSize: 13,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#b09080",
  },
  chipTextActive: {
    color: "#3d2415",
    fontWeight: "800",
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: "white",
    marginLeft: 2,
  },
});
