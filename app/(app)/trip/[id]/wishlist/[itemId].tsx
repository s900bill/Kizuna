import { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useWishlist } from "@/hooks/useWishlist";
import { useAuth } from "@/contexts/AuthContext";
import { parseGoogleMapsLink, isLocationLink } from "@/lib/parsePlaceLink";
import { BackgroundGradient } from "@/components/ui/BackgroundGradient";
import { GlassCard } from "@/components/ui/GlassCard";
import { supabase } from "@/lib/supabase";

type WishlistType = "food" | "spot" | "shopping" | "stay";

const TYPE_OPTIONS: {
  value: WishlistType;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}[] = [
  {
    value: "food",
    label: "美食",
    icon: "restaurant-outline",
    color: "#F59E0B",
  },
  { value: "spot", label: "景點", icon: "location-outline", color: "#10B981" },
  { value: "shopping", label: "購物", icon: "cart-outline", color: "#EC4899" },
  { value: "stay", label: "住宿", icon: "bed-outline", color: "#6366F1" },
];

export default function EditWishlistScreen() {
  const { id: tripId, itemId } = useLocalSearchParams<{
    id: string;
    itemId: string;
  }>();
  const router = useRouter();
  const {
    items,
    updateItem,
    deleteItem,
    loading: itemsLoading,
  } = useWishlist(tripId);
  const { user } = useAuth();

  const [title, setTitle] = useState("");
  const [type, setType] = useState<WishlistType>("spot");
  const [locationName, setLocationName] = useState("");
  const [link, setLink] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [clipboardLink, setClipboardLink] = useState<string | null>(null);

  const [fetchLoading, setFetchLoading] = useState(true);

  // Fetch the item explicitly on mount to guarantee data availability
  useEffect(() => {
    const loadItem = async () => {
      try {
        setFetchLoading(true);
        // First check if it's already in the hooks items
        const existingItem = items.find((i) => i.id === itemId);
        if (existingItem) {
          setTitle(existingItem.title);
          setType((existingItem.type as WishlistType) || "spot");
          setLocationName(existingItem.location_name || "");
          setLink(existingItem.link || "");
          setNotes(existingItem.notes || "");
          return;
        }

        // If not in state, fetch directly
        const { data, error } = await supabase
          .from("wishlist_items")
          .select("*")
          .eq("id", itemId)
          .single();

        if (error) throw error;
        if (data) {
          setTitle(data.title);
          setType((data.type as WishlistType) || "spot");
          setLocationName(data.location_name || "");
          setLink(data.link || "");
          setNotes(data.notes || "");
        }
      } catch (e) {
        console.error("Error loading item string", e);
        Alert.alert("讀取失敗", "找不到這個項目");
        router.back();
      } finally {
        setFetchLoading(false);
      }
    };

    loadItem();
  }, [itemId, items]);

  useEffect(() => {
    checkClipboard();
  }, []);

  const checkClipboard = async () => {
    try {
      const text = await Clipboard.getStringAsync();
      if (text && isLocationLink(text)) {
        setClipboardLink(text);
      }
    } catch (e) {
      // Error handling
    }
  };

  const parseAndApply = async (url: string) => {
    setParsing(true);
    try {
      const apiKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY;
      if (!apiKey) {
        Alert.alert("設定錯誤", "缺少 Google Maps API Key，無法解析連結。");
        return false;
      }

      const parsed = await parseGoogleMapsLink(url, apiKey);

      if (parsed) {
        if (parsed.title) setTitle(parsed.title);
        if (parsed.address) setLocationName(parsed.address);
        if (parsed.type) setType(parsed.type);

        if (parsed.link && parsed.link !== link) {
          setLink(parsed.link);
        } else {
          setLink(url);
        }

        return true;
      } else {
        Alert.alert("解析失敗", "無法從此連結辨識地點資訊，請手動輸入。");
      }
    } catch (e) {
      Alert.alert("解析錯誤", "發生未預期的錯誤");
    } finally {
      setParsing(false);
    }
    return false;
  };

  const handlePasteLink = async () => {
    if (!clipboardLink) return;
    const success = await parseAndApply(clipboardLink);
    if (success) {
      setClipboardLink(null);
    }
  };

  const handleLinkChange = async (text: string) => {
    setLink(text);
    if (isLocationLink(text) && !title) {
      await parseAndApply(text);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("錯誤", "請輸入名稱");
      return;
    }

    setSaving(true);
    try {
      const success = await updateItem(itemId, {
        title: title.trim(),
        type,
        location_name: locationName.trim() || undefined,
        link: link.trim() || undefined,
        notes: notes.trim() || undefined,
      });

      if (!success) {
        return;
      }

      router.back();
    } catch (err) {
      Alert.alert("錯誤", "更新失敗，請稍後再試");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert("刪除項目", `確定要刪除「${title}」嗎？`, [
      { text: "取消", style: "cancel" },
      {
        text: "刪除",
        style: "destructive",
        onPress: async () => {
          const { error } = await deleteItem(itemId);
          if (!error) {
            router.back();
          } else {
            Alert.alert("錯誤", "刪除失敗");
          }
        },
      },
    ]);
  };

  // Show a loading screen while `useWishlist` is fetching items and we don't have the data yet.
  if (fetchLoading) {
    return (
      <View
        style={[
          styles.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <BackgroundGradient style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: "編輯口袋名單",
          headerTransparent: true,
          headerTintColor: "#111827",
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.headerButton}
            >
              <Ionicons name="chevron-back" size={24} color="#111827" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={handleDelete}
              style={[styles.headerButton, { backgroundColor: "#FEE2E2" }]}
            >
              <Ionicons name="trash-outline" size={20} color="#EF4444" />
            </TouchableOpacity>
          ),
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Add generous top padding to account for transparent header */}
          <View style={{ height: 100 }} />

          {clipboardLink && (
            <TouchableOpacity
              style={styles.clipboardBanner}
              onPress={handlePasteLink}
            >
              <View style={styles.clipboardIcon}>
                <Ionicons name="link" size={20} color="#fff" />
              </View>
              <View style={styles.clipboardContent}>
                <Text style={styles.clipboardTitle}>偵測到地圖連結</Text>
                <Text style={styles.clipboardText} numberOfLines={1}>
                  {clipboardLink}
                </Text>
              </View>
              {parsing ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.clipboardAction}>貼上</Text>
              )}
            </TouchableOpacity>
          )}

          <GlassCard style={styles.formCard}>
            {/* Link Input */}
            <Text style={[styles.label, { marginTop: 0 }]}>
              貼上連結 (自動辨識)
            </Text>
            <View style={styles.linkInputContainer}>
              <TextInput
                style={[styles.input, styles.linkInput]}
                value={link}
                onChangeText={handleLinkChange}
                placeholder="貼上 Google Maps 連結"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                keyboardType="url"
              />
              <TouchableOpacity
                style={styles.pasteButton}
                onPress={async () => {
                  const text = await Clipboard.getStringAsync();
                  if (text) handleLinkChange(text);
                }}
              >
                <Ionicons name="clipboard-outline" size={20} color="#3B82F6" />
              </TouchableOpacity>
            </View>

            {/* Type Selector */}
            <Text style={styles.label}>類型</Text>
            <View style={styles.typeSelector}>
              {TYPE_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  style={[
                    styles.typeButton,
                    type === option.value && { backgroundColor: option.color },
                  ]}
                  onPress={() => setType(option.value)}
                >
                  <Ionicons
                    name={option.icon}
                    size={20}
                    color={type === option.value ? "#fff" : option.color}
                  />
                  <Text
                    style={[
                      styles.typeLabel,
                      type === option.value && styles.typeLabelActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Title */}
            <Text style={styles.label}>名稱 *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="例：一蘭拉麵 本店"
              placeholderTextColor="#9CA3AF"
            />

            {/* Location */}
            <Text style={styles.label}>地點</Text>
            <TextInput
              style={styles.input}
              value={locationName}
              onChangeText={setLocationName}
              placeholder="例：福岡市中央區"
              placeholderTextColor="#9CA3AF"
            />

            {/* Notes */}
            <Text style={styles.label}>備註</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              placeholder="筆記..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
            />

            <TouchableOpacity
              style={[styles.saveButton, saving && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>儲存變更</Text>
              )}
            </TouchableOpacity>
          </GlassCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </BackgroundGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  formCard: {
    padding: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 8,
    marginTop: 16,
  },
  typeSelector: {
    flexDirection: "row",
    gap: 8,
  },
  typeButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.8)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    gap: 4,
  },
  typeLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
  },
  typeLabelActive: {
    color: "#fff",
  },
  input: {
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#374151",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  saveButton: {
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 24,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  clipboardBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 12,
  },
  clipboardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  clipboardContent: {
    flex: 1,
  },
  clipboardTitle: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  clipboardText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 2,
  },
  clipboardAction: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 8,
  },
  linkInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  linkInput: {
    flex: 1,
  },
  pasteButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(59, 130, 246, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(59, 130, 246, 0.2)",
  },
});
