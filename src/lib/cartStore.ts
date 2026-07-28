import { create } from "zustand";
import type { FoodItem, CartItem, Restaurant } from "./foodData";

interface CartStore {
  items: CartItem[];
  selectedRestaurant: Restaurant | null;
  setRestaurant: (r: Restaurant) => void;
  addItem: (food: FoodItem) => void;
  removeItem: (foodId: string) => void;
  updateQuantity: (foodId: string, qty: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getCount: () => number;
}

export const useCart = create<CartStore>((set, get) => ({
  items: [],
  selectedRestaurant: null,

  setRestaurant: (r) => set({ selectedRestaurant: r }),

  addItem: (food) => {
    const { items, selectedRestaurant } = get();
    const existing = items.find((i) => i.food.id === food.id);
    if (existing) {
      set({
        items: items.map((i) =>
          i.food.id === food.id ? { ...i, quantity: i.quantity + 1 } : i
        ),
      });
    } else {
      set({
        items: [
          ...items,
          { food, quantity: 1, restaurant: selectedRestaurant! },
        ],
      });
    }
  },

  removeItem: (foodId) => {
    set({ items: get().items.filter((i) => i.food.id !== foodId) });
  },

  updateQuantity: (foodId, qty) => {
    if (qty <= 0) {
      get().removeItem(foodId);
      return;
    }
    set({
      items: get().items.map((i) =>
        i.food.id === foodId ? { ...i, quantity: qty } : i
      ),
    });
  },

  clearCart: () => set({ items: [], selectedRestaurant: null }),

  getTotal: () => get().items.reduce((sum, i) => sum + i.food.price * i.quantity, 0),

  getCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));
