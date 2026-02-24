type Listener = () => void;

class TripEventBus {
  private listeners: { [key: string]: Listener[] } = {};

  onItemUpdated(listener: Listener) {
    if (!this.listeners["item_updated"]) {
      this.listeners["item_updated"] = [];
    }
    this.listeners["item_updated"].push(listener);

    // Return unsubscribe function
    return () => {
      if (this.listeners["item_updated"]) {
        this.listeners["item_updated"] = this.listeners["item_updated"].filter(
          (l) => l !== listener,
        );
      }
    };
  }

  emitItemUpdated() {
    if (this.listeners["item_updated"]) {
      this.listeners["item_updated"].forEach((listener) => listener());
    }
  }

  onWishlistUpdated(listener: Listener) {
    if (!this.listeners["wishlist_updated"]) {
      this.listeners["wishlist_updated"] = [];
    }
    this.listeners["wishlist_updated"].push(listener);

    return () => {
      if (this.listeners["wishlist_updated"]) {
        this.listeners["wishlist_updated"] = this.listeners[
          "wishlist_updated"
        ].filter((l) => l !== listener);
      }
    };
  }

  emitWishlistUpdated() {
    if (this.listeners["wishlist_updated"]) {
      this.listeners["wishlist_updated"].forEach((listener) => listener());
    }
  }
}

export const tripEvents = new TripEventBus();
