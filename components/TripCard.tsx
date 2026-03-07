import { View, Text, Pressable, Platform, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { SurfaceCard } from "@/components/ui/SurfaceCard";
import { Ionicons } from "@expo/vector-icons";
import { useSeniorMode } from "@/contexts/SeniorModeContext";

type TripCardProps = {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  onPress?: () => void;
};

export function TripCard({
  id,
  name,
  startDate,
  endDate,
  onPress,
}: TripCardProps) {
  const router = useRouter();
  const { fontSize } = useSeniorMode();

  const formatDateRange = () => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days =
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    return `${start.getMonth() + 1}/${start.getDate()} - ${end.getMonth() + 1}/${end.getDate()} (${days}天)`;
  };

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/trip/${id}` as any);
    }
  };

  return (
    <Pressable
      testID={`trip-card-${id}`}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.container,
        Platform.OS === "ios" && pressed && { opacity: 0.7 },
      ]}
      android_ripple={{ color: "rgba(0,0,0,0.05)" }}
    >
      <SurfaceCard style={styles.card} accent="#1E3A8A">
        <View style={styles.header}>
          <Text style={[styles.name, { fontSize: fontSize(18) }]}>{name}</Text>
          <Text style={[styles.date, { fontSize: fontSize(14) }]}>
            {formatDateRange()}
          </Text>
        </View>
        {/* Decoration: Subtle chevron or icon */}
        <Ionicons
          name="chevron-forward"
          size={20}
          color="#9CA3AF"
          style={styles.chevron}
        />
      </SurfaceCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12, // Reduced margin
    paddingHorizontal: 4, // Add padding to let shadow render
    paddingBottom: 4, // Add padding to let shadow render
    paddingTop: 2, // Slight top padding
  },
  card: {
    paddingVertical: 20,
    paddingRight: 20,
    paddingLeft: 16, // Account for 4px accent bar
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  header: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1E3A8A", // Kizuna brand navy
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: "#6B7280",
    fontWeight: "500",
  },
  chevron: {
    marginLeft: 8,
  },
});
