import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  Alert,
} from "react-native";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { useState, useRef, useEffect, useCallback } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useItineraryMutations } from "@/hooks/useItineraryMutations";
import { useTrip } from "@/hooks/useTrip";
import { supabase } from "@/lib/supabase";
import { ItineraryItem } from "@/types/trip";
import { TimePickerField } from "@/components/TimePickerField";
import { WishlistSelector } from "@/components/WishlistSelector";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { BackgroundGradient } from "@/components/ui/BackgroundGradient";

export default function EditItineraryItemScreen() {
  const { id: tripId, itemId } = useLocalSearchParams<{
    id: string;
    itemId: string;
  }>();
  const insets = useSafeAreaInsets();
  const { updateItem, deleteItem, loading: saving } = useItineraryMutations();
  const { days } = useTrip(tripId);

  // Fetch loading state
  const [fetching, setFetching] = useState(true);

  // Selected day for this item
  const [selectedDayId, setSelectedDayId] = useState<string>("");

  // Refs for input navigation
  const locationRef = useRef<TextInput>(null);
  const linkRef = useRef<TextInput>(null);
  const notesRef = useRef<TextInput>(null);

  // Wishlist selector
  const [wishlistModalVisible, setWishlistModalVisible] = useState(false);

  const [form, setForm] = useState<{
    title: string;
    type: ItineraryItem["type"];
    start_time: string;
    end_time: string;
    location_name: string;
    link: string;
    notes: string;
    transport_mode: string;
    duration_minutes: string;
  }>({
    title: "",
    type: "spot",
    start_time: "",
    end_time: "",
    location_name: "",
    link: "",
    notes: "",
    transport_mode: "walking",
    duration_minutes: "",
  });

  const fetchItem = useCallback(async () => {
    try {
      setFetching(true);
      const { data, error } = await supabase
        .from("itinerary_items")
        .select("*")
        .eq("id", itemId)
        .single();

      if (error) throw error;

      if (data) {
        setForm({
          title: data.title,
          type: data.type,
          start_time: data.start_time ? data.start_time.slice(0, 5) : "",
          end_time: data.end_time ? data.end_time.slice(0, 5) : "",
          location_name: data.location_name || "",
          link: data.link || "",
          notes: data.notes || "",
          transport_mode: data.transport_mode || "walking",
          duration_minutes: data.duration_minutes
            ? data.duration_minutes.toString()
            : "",
        });
        setSelectedDayId(data.day_id);
      }
    } catch (error) {
      console.error("Error fetching item:", error);
      Alert.alert("錯誤", "無法讀取行程資料");
      router.back();
    } finally {
      setFetching(false);
    }
  }, [itemId]);

  useEffect(() => {
    if (itemId) {
      fetchItem();
    }
  }, [itemId, fetchItem]);

  const handleSave = async () => {
    if (!form.title.trim()) {
      Alert.alert("提示", "請輸入標題");
      return;
    }

    if (form.start_time && form.end_time) {
      if (form.start_time >= form.end_time) {
        Alert.alert("提示", "結束時間必須晚於開始時間");
        return;
      }
    }

    const success = await updateItem(itemId, {
      day_id: selectedDayId,
      title: form.title,
      type: form.type,
      start_time: form.start_time || undefined,
      end_time: form.end_time || undefined,
      location_name: form.location_name || undefined,
      link: form.link || undefined,
      notes: form.notes || undefined,
      transport_mode:
        form.type === "transport" ? form.transport_mode : undefined,
      duration_minutes:
        form.type === "transport"
          ? parseInt(form.duration_minutes) || undefined
          : undefined,
    });

    if (success) {
      router.back();
    }
  };

  const handleDelete = async () => {
    const confirmMessage = "確定要刪除這個行程嗎？此操作無法復原。";

    const doDelete = async () => {
      const success = await deleteItem(itemId);
      if (success) {
        // On web, router.back() can freeze if page was opened directly (no history)
        // Use replace to navigate to trip page reliably
        if (typeof window !== "undefined" && !window.history?.length) {
          router.replace(`/(app)/trip/${tripId}`);
        } else {
          router.back();
        }
      }
    };

    // Web: window.confirm
    if (
      typeof window !== "undefined" &&
      typeof (window as any).confirm === "function"
    ) {
      if ((window as any).confirm(confirmMessage)) doDelete();
      return;
    }

    // Native: Alert.alert
    Alert.alert("刪除行程", confirmMessage, [
      { text: "取消", style: "cancel" },
      { text: "刪除", style: "destructive", onPress: doDelete },
    ]);
  };

  const types: { value: ItineraryItem["type"]; label: string; icon: any }[] = [
    { value: "spot", label: "景點", icon: "location" },
    { value: "food", label: "餐廳", icon: "restaurant" },
    { value: "transport", label: "交通", icon: "navigate" },
    { value: "shopping", label: "購物", icon: "cart" },
    { value: "flight", label: "航班", icon: "airplane" },
    { value: "stay", label: "住宿", icon: "bed" },
  ];

  const transportModes = [
    { value: "walking", label: "步行", icon: "walk" },
    { value: "driving", label: "開車", icon: "car" },
    { value: "transit", label: "大眾運輸", icon: "train" },
    { value: "bicycle", label: "自行車", icon: "bicycle" },
  ];

  // Format day label
  const getDayLabel = (dayIndex: number, date?: string) => {
    // day_index is 1-based from database
    const dayNum = `Day ${dayIndex}`;
    if (date) {
      const d = new Date(date);
      const localDate = new Date(d.getTime() + d.getTimezoneOffset() * 60000);
      return `${dayNum} (${localDate.getMonth() + 1}/${localDate.getDate()})`;
    }
    return dayNum;
  };

  if (fetching) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <BackgroundGradient style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <ScreenHeader
        title="編輯行程"
        showBack={true}
        rightAction={
          <TouchableOpacity
            onPress={handleDelete}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: "#FEE2E2",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, paddingBottom: insets.bottom }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        >
          {/* Wishlist Button */}
          <TouchableOpacity
            style={styles.wishlistButton}
            onPress={() => setWishlistModalVisible(true)}
          >
            <Ionicons name="heart" size={18} color="#EC4899" />
            <Text style={styles.wishlistButtonText}>從口袋名單填入</Text>
          </TouchableOpacity>

          {/* Day Selector */}
          {days.length >= 1 && (
            <>
              <Text style={[styles.label, { marginTop: 0 }]}>選擇日期</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.dayScroll}
              >
                {days.map((day) => (
                  <TouchableOpacity
                    key={day.id}
                    style={[
                      styles.dayButton,
                      selectedDayId === day.id && styles.dayButtonSelected,
                    ]}
                    onPress={() => setSelectedDayId(day.id)}
                  >
                    <Text
                      style={[
                        styles.dayButtonText,
                        selectedDayId === day.id &&
                          styles.dayButtonTextSelected,
                      ]}
                    >
                      {getDayLabel(day.day_index, day.date)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </>
          )}

          {/* Type Selector */}
          <Text style={styles.label}>類型</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.typeScroll}
          >
            {types.map((type) => (
              <TouchableOpacity
                key={type.value}
                style={[
                  styles.typeButton,
                  form.type === type.value && styles.selectedTypeButton,
                ]}
                onPress={() =>
                  setForm((prev) => ({ ...prev, type: type.value }))
                }
              >
                <Ionicons
                  name={type.icon}
                  size={20}
                  color={form.type === type.value ? "#fff" : "#6B7280"}
                />
                <Text
                  style={[
                    styles.typeText,
                    form.type === type.value && styles.selectedTypeText,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Transport Mode (Only for Transport) */}
          {form.type === "transport" && (
            <>
              <Text style={styles.label}>交通方式</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.typeScroll}
              >
                {transportModes.map((mode) => (
                  <TouchableOpacity
                    key={mode.value}
                    style={[
                      styles.typeButton,
                      form.transport_mode === mode.value &&
                        styles.selectedTypeButton,
                    ]}
                    onPress={() =>
                      setForm((prev) => ({
                        ...prev,
                        transport_mode: mode.value,
                      }))
                    }
                  >
                    <Ionicons
                      name={mode.icon as any}
                      size={20}
                      color={
                        form.transport_mode === mode.value ? "#fff" : "#6B7280"
                      }
                    />
                    <Text
                      style={[
                        styles.typeText,
                        form.transport_mode === mode.value &&
                          styles.selectedTypeText,
                      ]}
                    >
                      {mode.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.label}>預估時間 (分鐘)</Text>
              <TextInput
                style={styles.input}
                placeholder="15"
                placeholderTextColor="#9CA3AF"
                value={form.duration_minutes}
                onChangeText={(text) =>
                  setForm((prev) => ({ ...prev, duration_minutes: text }))
                }
                keyboardType="numeric"
                returnKeyType="done"
              />
            </>
          )}

          {/* Title */}
          <Text style={styles.label}>標題 *</Text>
          <TextInput
            style={styles.input}
            placeholder="例如：清水寺、一蘭拉麵"
            placeholderTextColor="#9CA3AF"
            value={form.title}
            onChangeText={(text) =>
              setForm((prev) => ({ ...prev, title: text }))
            }
            returnKeyType="next"
            onSubmitEditing={() => locationRef.current?.focus()}
            blurOnSubmit={false}
          />

          {/* Time */}
          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>開始時間</Text>
              <TimePickerField
                value={form.start_time}
                onChange={(t) =>
                  setForm((prev) => ({ ...prev, start_time: t }))
                }
                placeholder="09:00"
              />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>結束時間</Text>
              <TimePickerField
                value={form.end_time}
                onChange={(t) => setForm((prev) => ({ ...prev, end_time: t }))}
                placeholder="10:30"
              />
            </View>
          </View>

          {/* Location + Link (Hide for Transport) */}
          {form.type !== "transport" && (
            <>
              <Text style={styles.label}>地點</Text>
              <TextInput
                ref={locationRef}
                style={styles.input}
                placeholder="搜尋地點或是輸入地址"
                placeholderTextColor="#9CA3AF"
                value={form.location_name}
                onChangeText={(text) =>
                  setForm((prev) => ({ ...prev, location_name: text }))
                }
                returnKeyType="next"
                onSubmitEditing={() => linkRef.current?.focus()}
                blurOnSubmit={false}
              />

              <Text style={styles.label}>連結</Text>
              <TextInput
                ref={linkRef}
                style={styles.input}
                placeholder="貼上網址 (Google Maps, 餐廳預約...)"
                placeholderTextColor="#9CA3AF"
                value={form.link}
                onChangeText={(text) =>
                  setForm((prev) => ({ ...prev, link: text }))
                }
                autoCapitalize="none"
                keyboardType="url"
                returnKeyType="next"
                onSubmitEditing={() => notesRef.current?.focus()}
                blurOnSubmit={false}
              />
            </>
          )}

          {/* Notes */}
          <Text style={styles.label}>備註</Text>
          <TextInput
            ref={notesRef}
            style={[styles.input, styles.textArea]}
            placeholder="輸入備註事項..."
            placeholderTextColor="#9CA3AF"
            value={form.notes}
            onChangeText={(text) =>
              setForm((prev) => ({ ...prev, notes: text }))
            }
            multiline
            textAlignVertical="top"
          />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitButton, saving && styles.disabledButton]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>儲存變更</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <WishlistSelector
        tripId={tripId}
        visible={wishlistModalVisible}
        onClose={() => setWishlistModalVisible(false)}
        onSelect={(item) => {
          setForm((prev) => ({
            ...prev,
            title: item.title,
            type: ([
              "food",
              "spot",
              "shopping",
              "stay",
              "transport",
              "flight",
            ].includes(item.type || "")
              ? item.type
              : "spot") as ItineraryItem["type"],
            location_name: item.location_name || prev.location_name || "",
            link: item.link || prev.link || "",
            notes: item.notes || prev.notes || "",
          }));
          setWishlistModalVisible(false);
        }}
      />
    </BackgroundGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    padding: 24, // Comfortable padding
    paddingBottom: 40,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    color: "#374151", // Gray-700
    marginBottom: 8,
    marginTop: 24, // Distinct sections
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    paddingHorizontal: 16,
    height: 48, // Standard touch target
    fontSize: 16,
    color: "#111827",
    justifyContent: "center",
  },
  timeButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 8,
    height: 48, // Match input height
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  timeButtonText: {
    fontSize: 16,
    color: "#111827",
  },
  placeholderText: {
    color: "#9CA3AF",
  },
  row: {
    flexDirection: "row",
    gap: 16,
  },
  halfInput: {
    flex: 1,
  },
  textArea: {
    height: 120, // Taller for notes
    paddingTop: 12,
    paddingBottom: 12,
    textAlignVertical: "top",
  },
  typeScroll: {
    flexDirection: "row",
    marginBottom: 8,
    marginHorizontal: -24, // Edge-to-edge scroll
    paddingHorizontal: 24,
  },
  typeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 24, // Pill shape
    marginRight: 12,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  selectedTypeButton: {
    backgroundColor: "#3B82F6",
    borderColor: "#3B82F6",
  },
  typeText: {
    fontSize: 14,
    color: "#4B5563",
    fontWeight: "500",
  },
  selectedTypeText: {
    color: "#fff",
    fontWeight: "600",
  },
  footer: {
    padding: 16,
    paddingBottom: Platform.OS === "ios" ? 16 : 24, // Extra safe area
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  submitButton: {
    backgroundColor: "#3B82F6",
    paddingVertical: 14, // Taller button
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#2563EB",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledButton: {
    backgroundColor: "#93C5FD",
    shadowOpacity: 0,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  deleteButtonHeader: {
    padding: 8,
    marginRight: -8,
  },
  dayScroll: {
    flexDirection: "row",
    marginBottom: 8,
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  dayButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 20,
    marginRight: 10,
  },
  dayButtonSelected: {
    backgroundColor: "#10B981",
    borderColor: "#10B981",
  },
  dayButtonText: {
    fontSize: 14,
    color: "#4B5563",
    fontWeight: "500",
  },
  dayButtonTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  wishlistButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FDF2F8",
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: "#FBCFE8",
    borderStyle: "dashed",
  },
  wishlistButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#DB2777",
  },
});
