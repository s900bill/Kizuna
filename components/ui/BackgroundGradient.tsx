import React from "react";
import { StyleSheet, ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function BackgroundGradient({ children, style }: ViewProps) {
  return (
    <SafeAreaView
      style={[styles.container, style]}
      edges={["right", "top", "left"]}
    >
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB", // UI UX PRO MAX Native First Background
  },
});
