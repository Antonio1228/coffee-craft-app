import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getFloatingBottomOffset } from "../lib/safeArea";

type Props = {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: "default" | "warm";
  bottom?: number;
};

export function AppToast({
  title,
  message,
  actionLabel,
  onAction,
  variant = "default",
  bottom,
}: Props) {
  const insets = useSafeAreaInsets();
  const warm = variant === "warm";
  const resolvedBottom = bottom ?? getFloatingBottomOffset(insets.bottom);

  return (
    <View style={[styles.wrap, { bottom: resolvedBottom }]} pointerEvents="box-none">
      <View style={[styles.toast, warm && styles.toastWarm]}>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message} numberOfLines={1}>
            {message}
          </Text>
        </View>
        {actionLabel && onAction ? (
          <Pressable style={styles.actionBtn} onPress={onAction}>
            <Text style={styles.actionText}>{actionLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export default AppToast;

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 14,
    right: 14,
  },
  toast: {
    backgroundColor: "#fff3e8",
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 18,
    elevation: 8,
  },
  toastWarm: {
    backgroundColor: "#ffe9d2",
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: "800",
    color: "#3d2415",
  },
  message: {
    fontSize: 12,
    color: "#7a5a48",
    marginTop: 2,
  },
  actionBtn: {
    backgroundColor: "#8a4b2f",
    minHeight: 38,
    borderRadius: 14,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
  },
});
