import { useState, useCallback, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { WishlistItem } from "@/types/wishlist";
import { useAuth } from "@/contexts/AuthContext";
import { tripEvents } from "@/utils/tripEvents";

export function useWishlist(tripId: string) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    if (!tripId) return;

    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from("wishlist_items")
        .select(
          "*, itinerary_items!wishlist_item_id(day_id, trip_days(day_index))",
        )
        .eq("trip_id", tripId)
        .order("created_at", { ascending: false });

      if (fetchError) throw fetchError;

      // Defensively deduplicate items by ID in case Supabase joins return duplicates
      const rawData = data || [];
      const uniqueMap = new Map();
      rawData.forEach((item) => {
        if (!uniqueMap.has(item.id)) {
          uniqueMap.set(item.id, item);
        }
      });

      setItems(Array.from(uniqueMap.values()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "載入失敗");
      console.error("Error loading wishlist:", err);
    } finally {
      setLoading(false);
    }
  }, [tripId]);

  const createItem = useCallback(
    async (
      item: Omit<
        WishlistItem,
        "id" | "created_at" | "added_to_itinerary" | "itinerary_items"
      >,
    ) => {
      if (!user?.id || !tripId) {
        setError("未登入或未提供行程ID");
        return false;
      }

      try {
        setLoading(true);
        setError(null);

        const { data, error: insertError } = await supabase
          .from("wishlist_items")
          .insert([
            {
              trip_id: item.trip_id,
              user_id: item.user_id,
              title: item.title,
              type: item.type,
              location_name: item.location_name,
              link: item.link,
              notes: item.notes,
              // New fields
              google_place_id: item.google_place_id,
              lat: item.lat,
              lng: item.lng,
              phone: item.phone,
              opening_hours: item.opening_hours,
              rating: item.rating,
              photo_url: item.photo_url,
            },
          ])
          .select()
          .single();

        if (insertError) throw insertError;

        setItems((prev) => [data, ...prev]);
        tripEvents.emitWishlistUpdated();
        return true;
      } catch (err) {
        console.error("Error creating wishlist item:", err);
        setError(err instanceof Error ? err.message : "新增失敗");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [tripId, user?.id],
  );

  const deleteItem = useCallback(async (itemId: string) => {
    try {
      const { error } = await supabase
        .from("wishlist_items")
        .delete()
        .eq("id", itemId);

      if (error) throw error;

      setItems((prev) => prev.filter((item) => item.id !== itemId));
      tripEvents.emitWishlistUpdated();
      return { error: null };
    } catch (err) {
      console.error("Error deleting wishlist item:", err);
      return { error: err };
    }
  }, []);

  const markAsAdded = useCallback(async (itemId: string) => {
    try {
      const { error } = await supabase
        .from("wishlist_items")
        .update({ added_to_itinerary: true })
        .eq("id", itemId);

      if (error) throw error;

      setItems((prev) =>
        prev.map((item) =>
          item.id === itemId ? { ...item, added_to_itinerary: true } : item,
        ),
      );
      tripEvents.emitWishlistUpdated();
      return { error: null };
    } catch (err) {
      console.error("Error updating wishlist item:", err);
      return { error: err };
    }
  }, []);

  const updateItem = useCallback(
    async (itemId: string, updates: Partial<WishlistItem>) => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("wishlist_items")
          .update(updates)
          .eq("id", itemId)
          .select(
            "*, itinerary_items!wishlist_item_id(day_id, trip_days(day_index))",
          )
          .single();

        if (error) throw error;

        setItems((prev) =>
          prev.map((i) => (i.id === itemId ? { ...i, ...data } : i)),
        );
        tripEvents.emitWishlistUpdated();
        return true;
      } catch (err) {
        console.error("Error updating wishlist item:", err);
        setError(err instanceof Error ? err.message : "更新失敗");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  return {
    items,
    loading,
    error,
    refetch: loadItems,
    createItem,
    updateItem,
    deleteItem,
    markAsAdded,
  };
}
