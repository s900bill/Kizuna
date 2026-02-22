import { TouchableOpacity, Text, StyleSheet, Alert, View } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTrip } from "@/hooks/useTrip";
import { useAuth } from "@/contexts/AuthContext"; // Assuming we need to check ownership (optional client-side) or just rely on RLS/Backend

interface DeleteTripButtonProps {
  tripId: string;
  tripName: string;
  isOwner: boolean;
}

export function DeleteTripButton({
  tripId,
  tripName,
  isOwner,
}: DeleteTripButtonProps) {
  const router = useRouter();
  const { deleteTrip } = useTrip(tripId);

  if (!isOwner) return null;

  const handleDelete = () => {
    const confirmMessage = `確定要刪除「${tripName}」嗎？此動作無法復原。`;

    // Web: use window.confirm (Alert.alert doesn't work in browsers)
    if (
      typeof window !== "undefined" &&
      typeof (window as any).confirm === "function"
    ) {
      if (!(window as any).confirm(confirmMessage)) return;
      performDelete();
      return;
    }

    // Native: use Alert.alert
    Alert.alert("刪除行程", confirmMessage, [
      { text: "取消", style: "cancel" },
      {
        text: "刪除",
        style: "destructive",
        onPress: performDelete,
      },
    ]);
  };

  const performDelete = async () => {
    const { error } = await deleteTrip();
    if (error) {
      if (
        typeof window !== "undefined" &&
        typeof (window as any).alert === "function"
      ) {
        (window as any).alert(`刪除失敗：${error.message}`);
      } else {
        Alert.alert("刪除失敗", error.message);
      }
    } else {
      router.replace("/");
    }
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handleDelete}>
      <Ionicons name="trash-outline" size={20} color="#EF4444" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
  },
});
