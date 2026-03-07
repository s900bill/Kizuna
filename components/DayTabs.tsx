import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { TripDay } from "@/types/trip";

interface DayTabsProps {
  days: TripDay[];
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
}

export function DayTabs({ days, selectedDayIndex, onSelectDay }: DayTabsProps) {
  if (!days || days.length === 0) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const weekDays = ["日", "一", "二", "三", "四", "五", "六"];
    return `${date.getMonth() + 1}/${date.getDate()} (${weekDays[date.getDay()]})`;
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {days.map((day, index) => {
          const isSelected = selectedDayIndex === index;
          return (
            <Pressable
              key={day.id}
              style={({ pressed }) => [
                styles.tab,
                isSelected && styles.selectedTab,
                Platform.OS === "ios" && pressed && { opacity: 0.7 },
              ]}
              android_ripple={{ borderless: false, color: "rgba(0,0,0,0.1)" }}
              onPress={() => onSelectDay(index)}
            >
              <Text
                style={[styles.dayText, isSelected && styles.selectedDayText]}
              >
                Day {day.day_index}
              </Text>
              <Text
                style={[styles.dateText, isSelected && styles.selectedDateText]}
              >
                {formatDate(day.date)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    // backgroundColor: '#fff', // Removed
    marginBottom: 8,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: "#FFFFFF", // Clean white crisp card
    alignItems: "center",
    minWidth: 88,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.06)", // Very subtle shadow border
    elevation: 1, // Tiny elevation
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  selectedTab: {
    backgroundColor: "#1E3A8A", // Kizuna Brand Navy
    borderColor: "#1E3A8A",
    shadowColor: "#1E3A8A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  dayText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4B5563",
  },
  selectedDayText: {
    color: "#fff",
  },
  dateText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 2,
    fontWeight: "500",
  },
  selectedDateText: {
    color: "#DBEAFE",
  },
});
