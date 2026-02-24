import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { useRouter, Href, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useWishlist } from "@/hooks/useWishlist";
import { WishlistItem } from "@/types/wishlist";
import { GlassCard } from "@/components/ui/GlassCard";
import { tripEvents } from "@/utils/tripEvents";

interface WishlistTabProps {
  tripId: string;
}

export function WishlistTab({ tripId }: WishlistTabProps) {
  const { items, loading, error, refetch, deleteItem, markAsAdded } =
    useWishlist(tripId);
  const router = useRouter();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  const getAddedInfo = (item: WishlistItem) => {
    if (item.itinerary_items && item.itinerary_items.length > 0) {
      // Collect all unique day indices
      const days = new Set<number>();
      let hasAddedWithoutDay = false;

      item.itinerary_items.forEach((itineraryItem: any) => {
        const tripDaysData = itineraryItem.trip_days;
        const dayIndex = Array.isArray(tripDaysData)
          ? tripDaysData[0]?.day_index
          : tripDaysData?.day_index;

        if (typeof dayIndex === "number") {
          days.add(dayIndex);
        } else {
          hasAddedWithoutDay = true;
        }
      });

      const sortedDays = Array.from(days).sort((a, b) => a - b);

      if (sortedDays.length > 0) {
        return {
          isAdded: true,
          label: `Day ${sortedDays.join(", ")}`,
        };
      } else if (hasAddedWithoutDay || item.itinerary_items.length > 0) {
        return {
          isAdded: true,
          label: item.itinerary_items.length > 1 ? "已加入多次" : "已加入",
        };
      }
    }

    // Fallback to legacy boolean
    if (item.added_to_itinerary) {
      return { isAdded: true, label: "已加入" };
    }
    return { isAdded: false, label: "" };
  };

  // Refetch when the screen gains focus (after adding new item)
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  // Refetch when other components broadcast an update
  useEffect(() => {
    const unsubscribe = tripEvents.onWishlistUpdated(() => {
      refetch();
    });
    return unsubscribe;
  }, [refetch]);

  const handleAddItem = () => {
    router.push(`/trip/${tripId}/wishlist/add` as Href);
  };

  const handleDelete = (item: WishlistItem) => {
    Alert.alert("刪除項目", `確定要刪除「${item.title}」嗎？`, [
      { text: "取消", style: "cancel" },
      {
        text: "刪除",
        style: "destructive",
        onPress: () => deleteItem(item.id),
      },
    ]);
  };

  const handleAddToItinerary = (item: WishlistItem) => {
    Alert.alert("加入行程", `要將「${item.title}」加入行程嗎？`, [
      { text: "取消", style: "cancel" },
      {
        text: "加入",
        onPress: () => {
          // Navigate to add itinerary item with pre-filled data
          // Removed legacy markAsAdded() to improve response time
          router.push({
            pathname: "/trip/[id]/item/add",
            params: {
              id: tripId,
              prefillTitle: item.title,
              prefillType: item.type || "spot",
              prefillLocation: item.location_name || "",
              prefillLink: item.link || "",
              prefillNotes: item.notes || "",
              wishlistItemId: item.id,
            },
          } as any);
        },
      },
    ]);
  };

  const getTypeIcon = (type?: string): keyof typeof Ionicons.glyphMap => {
    switch (type) {
      case "food":
        return "restaurant-outline";
      case "spot":
        return "location-outline";
      case "shopping":
        return "cart-outline";
      case "stay":
        return "bed-outline";
      default:
        return "star-outline";
    }
  };

  const getTypeColor = (type?: string) => {
    switch (type) {
      case "food":
        return "#F59E0B";
      case "spot":
        return "#10B981";
      case "shopping":
        return "#EC4899";
      case "stay":
        return "#6366F1";
      default:
        return "#9CA3AF";
    }
  };

  if (loading && items.length === 0) {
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
        <TouchableOpacity onPress={refetch}>
          <Text style={styles.retryText}>重試</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="heart-outline" size={48} color="#D1D5DB" />
        <Text style={styles.emptyText}>還沒有口袋名單</Text>
        <Text style={styles.emptySubtext}>把想去的地方存起來吧！</Text>
        <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
          <Ionicons name="add" size={20} color="#3B82F6" />
          <Text style={styles.addButtonText}>新增想去的地點</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor="#3B82F6"
          />
        }
        renderItem={({ item }) => {
          const addedInfo = getAddedInfo(item);
          return (
            <View style={styles.cardWrapper}>
              <GlassCard style={styles.card}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() =>
                    router.push(`/trip/${tripId}/wishlist/${item.id}` as any)
                  }
                >
                  <View style={styles.cardHeader}>
                    <View
                      style={[
                        styles.typeIcon,
                        { backgroundColor: getTypeColor(item.type) },
                      ]}
                    >
                      <Ionicons
                        name={getTypeIcon(item.type)}
                        size={16}
                        color="#fff"
                      />
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={styles.title}>{item.title}</Text>
                      {item.location_name && (
                        <View style={styles.locationRow}>
                          <Ionicons
                            name="location-sharp"
                            size={12}
                            color="#6B7280"
                          />
                          <Text style={styles.locationText}>
                            {item.location_name}
                          </Text>
                        </View>
                      )}
                    </View>
                    {addedInfo.isAdded && (
                      <View style={styles.addedBadge}>
                        <Ionicons
                          name="calendar-outline"
                          size={14}
                          color="#3B82F6"
                        />
                        <Text style={styles.addedText}>{addedInfo.label}</Text>
                      </View>
                    )}
                  </View>

                  {item.notes && (
                    <Text style={styles.notes} numberOfLines={2}>
                      {item.notes}
                    </Text>
                  )}
                </TouchableOpacity>

                <View style={styles.cardActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleAddToItinerary(item)}
                  >
                    <Ionicons
                      name="add-circle-outline"
                      size={18}
                      color="#3B82F6"
                    />
                    <Text style={styles.actionButtonText}>加入行程</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(item)}
                  >
                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </GlassCard>
            </View>
          );
        }}
      />

      {/* FAB */}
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
    padding: 20,
    paddingBottom: 100,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 32,
  },
  errorText: {
    color: "#EF4444",
    marginBottom: 12,
  },
  retryText: {
    color: "#3B82F6",
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
  },
  emptySubtext: {
    marginTop: 8,
    fontSize: 14,
    color: "#6B7280",
  },
  addButton: {
    marginTop: 24,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "rgba(255,255,255,0.7)",
    borderRadius: 24,
    gap: 6,
    borderWidth: 1,
    borderColor: "#fff",
  },
  addButtonText: {
    color: "#3B82F6",
    fontWeight: "600",
  },
  cardWrapper: {
    marginBottom: 12,
  },
  card: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  typeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  cardInfo: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  titleAdded: {
    textDecorationLine: "line-through",
    color: "#6B7280",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    color: "#6B7280",
  },
  addedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(59, 130, 246, 0.1)", // Light blue
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  addedText: {
    fontSize: 12,
    color: "#3B82F6", // Blue
    fontWeight: "600",
  },
  notes: {
    marginTop: 12,
    fontSize: 14,
    color: "#4B5563",
    lineHeight: 20,
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    gap: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    borderRadius: 8,
  },
  actionButtonText: {
    fontSize: 14,
    color: "#3B82F6",
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    paddingHorizontal: 10,
  },
  fab: {
    position: "absolute",
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#EC4899",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#EC4899",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
});
