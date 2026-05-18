import React from "react";
import {
  View,
  TextInput,
  Pressable,
  Text,
  StyleSheet,
} from "react-native";

type Props = {
  value: string;
  onChangeText: (text: string) => void;
};

export function SearchBar({ value, onChangeText }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <Text style={styles.icon}>🔍</Text>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder="搜尋：花香、拿鐵、低酸..."
          placeholderTextColor="#9f8f84"
          returnKeyType="search"
          clearButtonMode="never"
          underlineColorAndroid="transparent"
          accessibilityLabel="搜尋食譜"
          accessibilityRole="search"
        />
        {value.length > 0 && (
          <Pressable
            onPress={() => onChangeText("")}
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.clearButtonPressed,
            ]}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="清除搜尋"
          >
            <Text style={styles.clearText}>✕</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

export default SearchBar;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff3ea",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 2,
    gap: 6,
    shadowColor: "#4a3127",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },
  icon: {
    fontSize: 16,
    color: "#7a6a5e",
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#3f2618",
    paddingVertical: 10,
    padding: 0,
    margin: 0,
  },
  clearButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#d4b8a8",
    alignItems: "center",
    justifyContent: "center",
  },
  clearButtonPressed: {
    opacity: 0.6,
  },
  clearText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "700",
    lineHeight: 14,
  },
});
