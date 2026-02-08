-- Add wishlist_item_id to itinerary_items
ALTER TABLE itinerary_items
ADD COLUMN wishlist_item_id UUID REFERENCES wishlist_items(id) ON DELETE SET NULL;

-- Add index for better join performance
CREATE INDEX idx_itinerary_items_wishlist_item_id ON itinerary_items(wishlist_item_id);
