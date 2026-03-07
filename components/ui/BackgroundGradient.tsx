import React from "react";
import { StyleSheet, ViewProps, View } from "react-native";

export function BackgroundGradient({ children, style }: ViewProps) {
  return <View style={[styles.container, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB", // UI UX PRO MAX Native First Background
  },
});
