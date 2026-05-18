import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function AppLaunchScreen() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.ringsWrap}>
          <View style={styles.ringOuter} />
          <View style={styles.ringInner} />
          <Image
            source={require("../../assets/android-icon-foreground.png")}
            style={styles.logoMark}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.title}>Coffee Craft</Text>
        <Text style={styles.subtitle}>正在把你的食譜、收藏和咖啡旅程準備好</Text>
        <View style={styles.dotsRow}>
          <View style={styles.dot} />
          <View style={[styles.dot, styles.dotMid]} />
          <View style={styles.dot} />
        </View>
      </View>
    </SafeAreaView>
  );
}

export default AppLaunchScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#2b1e18",
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  ringsWrap: {
    width: 160,
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
    position: "relative",
  },
  ringOuter: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 5,
    borderColor: "rgba(240, 177, 114, 0.22)",
  },
  ringInner: {
    position: "absolute",
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 5,
    borderColor: "rgba(240, 177, 114, 0.34)",
  },
  logoMark: {
    width: 92,
    height: 92,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#fff2e7",
  },
  subtitle: {
    marginTop: 10,
    fontSize: 15,
    color: "#d5b9a5",
    textAlign: "center",
    lineHeight: 22,
  },
  dotsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 22,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#d5b9a5",
    opacity: 0.5,
  },
  dotMid: {
    opacity: 1,
    backgroundColor: "#f0b172",
  },
});
