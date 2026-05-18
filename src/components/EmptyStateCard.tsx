import React from "react";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  icon?: string;
  title: string;
  description: string;
};

export function EmptyStateCard({
  icon = "☕",
  title,
  description,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

export default EmptyStateCard;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff0e6",
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 22,
    alignItems: "center",
    gap: 6,
  },
  icon: {
    fontSize: 30,
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
    color: "#4a2f20",
    textAlign: "center",
  },
  description: {
    fontSize: 13,
    color: "#7a5a48",
    textAlign: "center",
    lineHeight: 20,
  },
});
