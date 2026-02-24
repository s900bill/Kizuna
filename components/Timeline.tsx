import * as React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ItineraryItem } from "@/types/trip";
import { useItineraryItems } from "@/hooks/useItineraryItems";
import { GlassCard } from "@/components/ui/GlassCard";

interface TimelineProps {
  tripId: string;
  dayId?: string;
}

export function Timeline({ tripId, dayId }: TimelineProps) {
  const { items, loading, error, refetch } = useItineraryItems(tripId, dayId);
  const router = useRouter();

  const handleAddItem = () => {
    if (!dayId) return;
    router.push({
      pathname: "/trip/[id]/item/add",
      params: { id: tripId, dayId },
    });
  };

  if (!dayId) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.placeholderText}>請選擇日期以查看行程</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="small" color="#3B82F6" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>載入失敗</Text>
        <TouchableOpacity onPress={() => refetch()}>
          <Text style={styles.retryText}>重試</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="list-outline" size={48} color="#D1D5DB" />
        <Text style={styles.emptyText}>這一天還沒有安排行程</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
          <Ionicons name="add" size={20} color="#3B82F6" />
          <Text style={styles.addButtonText}>新增第一個行程</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formatTime = (time?: string) => {
    if (!time) return "";
    return time.slice(0, 5); // HH:mm:ss -> HH:mm
  };

  const getTypeIcon = (type: ItineraryItem["type"]) => {
    switch (type) {
      case "food":
        return "restaurant-outline";
      case "transport":
        return "train-outline";
      case "spot":
        return "location-outline";
      case "shopping":
        return "cart-outline";
      case "flight":
        return "airplane-outline";
      case "stay":
        return "bed-outline";
      default:
        return "ellipse-outline";
    }
  };

  const getTypeColor = (type: ItineraryItem["type"]) => {
    switch (type) {
      case "food":
        return "#F59E0B"; // Amber
      case "transport":
        return "#3B82F6"; // Blue
      case "spot":
        return "#10B981"; // Emerald
      case "shopping":
        return "#EC4899"; // Pink
      case "flight":
        return "#8B5CF6"; // Violet
      case "stay":
        return "#6366F1"; // Indigo
      default:
        return "#9CA3AF";
    }
  };

  const getTransportIcon = (mode?: string) => {
    switch (mode) {
      case "walking":
        return "walk-outline";
      case "driving":
        return "car-outline";
      case "transit":
        return "train-outline";
      case "bicycle":
        return "bicycle-outline";
      default:
        return "navigate-outline";
    }
  };

  const handleNavigation = (item: ItineraryItem, index: number) => {
    let origin = "";
    if (index > 0) {
      const prevItem = items[index - 1];
      if (prevItem.lat && prevItem.lng) {
        origin = `${prevItem.lat},${prevItem.lng}`;
      } else if (prevItem.google_place_id) {
        origin = `&origin_place_id=${prevItem.google_place_id}`;
        // the variable origin will be appended, so we need a different approach:
      } else {
        origin = prevItem.location_name || prevItem.title;
      }
    }

    let destination = "";
    if (index < items.length - 1) {
      const nextItem = items[index + 1];
      if (nextItem.lat && nextItem.lng) {
        destination = `${nextItem.lat},${nextItem.lng}`;
      } else {
        destination = nextItem.location_name || nextItem.title;
      }
    }

    const transportModeMap: Record<string, string> = {
      driving: "driving",
      transit: "transit",
      walking: "walking",
      bicycle: "bicycling",
    };
    const mapMode =
      transportModeMap[item.transport_mode || "driving"] || "driving";

    let url = `https://www.google.com/maps/dir/?api=1&travelmode=${mapMode}`;

    if (index > 0) {
      const prevItem = items[index - 1];
      if (prevItem.google_place_id && (!prevItem.lat || !prevItem.lng)) {
        url += `&origin=${encodeURIComponent(prevItem.location_name || prevItem.title)}&origin_place_id=${prevItem.google_place_id}`;
      } else if (origin) {
        url += `&origin=${encodeURIComponent(origin)}`;
      }
    }

    if (index < items.length - 1) {
      const nextItem = items[index + 1];
      if (nextItem.google_place_id && (!nextItem.lat || !nextItem.lng)) {
        url += `&destination=${encodeURIComponent(nextItem.location_name || nextItem.title)}&destination_place_id=${nextItem.google_place_id}`;
      } else if (destination) {
        url += `&destination=${encodeURIComponent(destination)}`;
      }
    }

    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => (
          <View style={styles.itemContainer}>
            {/* Time Column */}
            <View style={styles.timeColumn}>
              {item.type === "transport" && item.duration_minutes ? (
                <Text style={styles.durationText}>
                  {item.duration_minutes}分
                </Text>
              ) : (
                <>
                  <Text style={styles.timeText}>
                    {formatTime(item.start_time)}
                  </Text>
                  {item.end_time && (
                    <Text style={styles.endTimeText}>
                      {formatTime(item.end_time)}
                    </Text>
                  )}
                </>
              )}
            </View>

            {/* Timeline Line & Dot */}
            <View style={styles.lineFilter}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: getTypeColor(item.type) },
                ]}
              >
                <Ionicons
                  name={
                    item.type === "transport"
                      ? getTransportIcon(item.transport_mode)
                      : getTypeIcon(item.type)
                  }
                  size={12}
                  color="#fff"
                />
              </View>
              {index !== items.length - 1 && <View style={styles.line} />}
            </View>

            {/* Content Card */}
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: "/trip/[id]/item/[itemId]",
                  params: { id: tripId, itemId: item.id },
                })
              }
              style={{ flex: 1 }} // Wrap in touchable, use GlassCard inside?
              // Actually GlassCard renders a View, we can pass style.
              // Better: TouchableOpacity contains GlassCard.
            >
              <GlassCard style={styles.card}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                {item.subtitle && (
                  <Text style={styles.itemSubtitle}>{item.subtitle}</Text>
                )}
                {item.type === "transport" && (
                  <TouchableOpacity
                    style={styles.navButton}
                    onPress={() => handleNavigation(item, index)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons
                      name="navigate-circle-outline"
                      size={16}
                      color="#3B82F6"
                    />
                    <Text style={styles.navButtonText}>開始導航</Text>
                  </TouchableOpacity>
                )}
                {item.location_name && item.type !== "transport" && (
                  <View style={styles.locationRow}>
                    <Ionicons name="location-sharp" size={12} color="#6B7280" />
                    <Text style={styles.locationText} numberOfLines={1}>
                      {item.location_name}
                    </Text>
                  </View>
                )}
                {item.link && (
                  <TouchableOpacity
                    style={styles.linkRow}
                    onPress={() => Linking.openURL(item.link || "")}
                  >
                    <Ionicons name="link-outline" size={12} color="#3B82F6" />
                    <Text style={styles.linkText} numberOfLines={1}>
                      開啟連結
                    </Text>
                  </TouchableOpacity>
                )}
              </GlassCard>
            </TouchableOpacity>
          </View>
        )}
      />
      {/* FAB to add item */}
      <TouchableOpacity style={styles.fab} onPress={handleAddItem}>
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 16,
    paddingHorizontal: 20, // Match header/tabs
    paddingBottom: 100,
  },
  fab: {
    position: "absolute",
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#3B82F6", // Keep Solid Blue for contrast
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  // ... centerContainer styles ...
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
    minHeight: 200,
  },
  placeholderText: {
    color: "#6B7280", // Darker gray for contrast on glass
    fontSize: 15,
    fontWeight: "500",
  },
  errorText: {
    color: "#EF4444",
    marginBottom: 12,
    fontSize: 15,
  },
  retryText: {
    color: "#3B82F6",
    fontWeight: "600",
    fontSize: 15,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    color: "#6B7280",
    fontSize: 16,
    fontWeight: "500",
  },
  addButton: {
    marginTop: 24,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "rgba(255,255,255,0.6)", // Glassy button
    borderRadius: 24,
    gap: 6,
    borderWidth: 1,
    borderColor: "#fff",
  },
  addButtonText: {
    color: "#3B82F6",
    fontWeight: "600",
    fontSize: 15,
  },
  itemContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  timeColumn: {
    width: 56,
    alignItems: "flex-end",
    paddingTop: 0,
    marginRight: 12,
  },
  timeText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#374151", // Gray-700: Dark gray for clear visibility on light bg
    fontVariant: ["tabular-nums"],
    letterSpacing: -0.5,
  },
  endTimeText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#9CA3AF", // Gray-400
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  durationText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    fontVariant: ["tabular-nums"],
    marginTop: 4,
  },
  lineFilter: {
    alignItems: "center",
    marginRight: 16,
    width: 24,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
    borderWidth: 2,
    borderColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  line: {
    width: 2,
    backgroundColor: "rgba(209, 213, 219, 0.5)", // Transparent Gray
    flex: 1,
    marginTop: -14,
    marginBottom: -20,
    zIndex: 0,
  },
  card: {
    padding: 16,
    // GlassCard handles bg and shadow
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
    letterSpacing: -0.3,
    textShadowColor: "rgba(0,0,0,0.1)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  itemSubtitle: {
    fontSize: 15,
    color: "#4B5563",
    marginBottom: 10,
    lineHeight: 22,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(243, 244, 246, 0.5)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  locationText: {
    fontSize: 13,
    color: "#4B5563",
    fontWeight: "500",
    maxWidth: "90%",
  },
  linkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(59, 130, 246, 0.1)", // Light Blue
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginTop: 6,
  },
  linkText: {
    fontSize: 13,
    color: "#3B82F6",
    fontWeight: "500",
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(59, 130, 246, 0.1)", // Light Blue
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  navButtonText: {
    fontSize: 13,
    color: "#3B82F6",
    fontWeight: "600",
  },
});
