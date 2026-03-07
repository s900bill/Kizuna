import * as React from "react";
import { View, StyleSheet, ViewProps, Platform } from "react-native";

interface SurfaceCardProps extends ViewProps {
  variant?: "elevated" | "flat";
}

/**
 * SurfaceCard - A crisp, clean UI UX PRO MAX compliant card component.
 * Replaces the problematic GlassCard with Native-first styling.
 */
export function SurfaceCard({
  children,
  style,
  variant = "elevated",
  ...props
}: SurfaceCardProps) {
  return (
    <View
      style={[
        styles.container,
        variant === "elevated" ? styles.elevated : styles.flat,
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16, // Professional UI UX Pro Max border radius
    backgroundColor: "#FFFFFF", // Pure white Crisp Card
  },
  elevated: {
    ...Platform.select({
      ios: {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
        // Optional subtle border on android to define edges perfectly
        borderColor: "rgba(0, 0, 0, 0.03)",
        borderWidth: 1,
      },
    }),
  },
  flat: {
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.08)",
  },
});
