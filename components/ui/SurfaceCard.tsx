import * as React from "react";
import { View, StyleSheet, ViewProps, Platform } from "react-native";

interface SurfaceCardProps extends ViewProps {
  /** "elevated" = subtle shadow, "flat" = subtle border only */
  variant?: "elevated" | "flat";
  /** Optional left accent bar color for visual richness */
  accent?: string;
}

/**
 * SurfaceCard - A crisp, clean UI UX PRO MAX compliant card component.
 * Pure white with native shadows + optional accent bar for visual hierarchy.
 */
export function SurfaceCard({
  children,
  style,
  variant = "elevated",
  accent,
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
      {accent && (
        <View style={[styles.accentBar, { backgroundColor: accent }]} />
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    position: "relative",
    overflow: "hidden",
  },
  elevated: {
    ...Platform.select({
      ios: {
        shadowColor: "#1E3A8A", // Kizuna brand shadow tint
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
      },
      android: {
        elevation: 2,
        borderColor: "rgba(30, 58, 138, 0.08)",
        borderWidth: 1,
      },
    }),
  },
  flat: {
    borderWidth: 1,
    borderColor: "rgba(0, 0, 0, 0.06)",
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
});
