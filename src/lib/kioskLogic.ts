export type KioskState =
  | "idle"
  | "greeting"
  | "menu"
  | "restaurant_choice"
  | "restaurant_select"
  | "confirm"
  | "payment"
  | "done";

export interface KioskResult {
  response: string;
  nextState: KioskState;
  selectedItem?: string;
  selectedRestaurant?: string;
  showRestaurants?: boolean;
  showPayment?: boolean;
}

export const MENU_ITEMS = ["Pizza", "Burger", "Dosa", "Pasta", "Sandwich", "Biryani", "Fried Rice", "Noodles"];

export const NEARBY_RESTAURANTS = [
  { name: "Spice Garden", distance: "0.3 km", rating: 4.5, deliveryTime: "15-20 min", icon: "🍛" },
  { name: "Pizza Palace", distance: "0.5 km", rating: 4.2, deliveryTime: "20-25 min", icon: "🍕" },
  { name: "Burger Barn", distance: "0.8 km", rating: 4.7, deliveryTime: "15-20 min", icon: "🍔" },
  { name: "Dragon Wok", distance: "1.0 km", rating: 4.3, deliveryTime: "25-30 min", icon: "🥡" },
  { name: "Dosa Hut", distance: "0.4 km", rating: 4.6, deliveryTime: "10-15 min", icon: "🥞" },
];

const ITEM_PRICES: Record<string, number> = {
  Pizza: 199,
  Burger: 149,
  Dosa: 89,
  Pasta: 179,
  Sandwich: 129,
  Biryani: 219,
  "Fried Rice": 159,
  Noodles: 139,
};

export function getItemPrice(item: string): number {
  return ITEM_PRICES[item] ?? 99;
}

export function processInput(
  input: string,
  currentState: KioskState,
  selectedItem: string | null,
  selectedRestaurant?: string | null
): KioskResult {
  const lower = input.toLowerCase().trim();

  switch (currentState) {
    case "greeting": {
      if (
        lower.includes("order") ||
        lower.includes("food") ||
        lower.includes("menu") ||
        lower.includes("eat") ||
        lower.includes("hungry")
      ) {
        return {
          response: `Great choice! Here are the items you can order: ${MENU_ITEMS.join(", ")}. What would you like to have?`,
          nextState: "menu",
        };
      }
      return {
        response:
          "Hi there! I can help you order food step by step. Just say 'I want to order food' or 'I'm hungry' to get started!",
        nextState: "greeting",
      };
    }

    case "menu": {
      const found = MENU_ITEMS.find((item) =>
        lower.includes(item.toLowerCase())
      );
      if (found) {
        return {
          response: `Nice! You picked ${found} (₹${getItemPrice(found)}). Would you like to order from a nearby restaurant or a specific restaurant?`,
          nextState: "restaurant_choice",
          selectedItem: found,
        };
      }
      return {
        response: `I didn't catch that. Please choose from: ${MENU_ITEMS.join(", ")}.`,
        nextState: "menu",
      };
    }

    case "restaurant_choice": {
      if (
        lower.includes("nearby") ||
        lower.includes("near") ||
        lower.includes("close") ||
        lower.includes("nearest") ||
        lower.includes("around")
      ) {
        const restaurantNames = NEARBY_RESTAURANTS.map(r => r.name).join(", ");
        return {
          response: `Here are nearby restaurants: ${restaurantNames}. Tap one or say the restaurant name to select!`,
          nextState: "restaurant_select",
          showRestaurants: true,
        };
      }
      if (lower.includes("specific") || lower.includes("particular")) {
        return {
          response: "Sure! Tell me the name of the restaurant you'd like to order from.",
          nextState: "restaurant_select",
        };
      }
      return {
        response: "Would you like to order from a nearby restaurant or do you have a specific one in mind?",
        nextState: "restaurant_choice",
      };
    }

    case "restaurant_select": {
      const foundRestaurant = NEARBY_RESTAURANTS.find((r) =>
        lower.includes(r.name.toLowerCase())
      );
      if (foundRestaurant) {
        return {
          response: `You selected ${foundRestaurant.name} (${foundRestaurant.distance} away, ${foundRestaurant.deliveryTime}). Your order: ${selectedItem} — ₹${getItemPrice(selectedItem || "")}. Shall I confirm this order?`,
          nextState: "confirm",
          selectedRestaurant: foundRestaurant.name,
        };
      }
      // Check if they typed something that could be a custom restaurant name
      if (lower.length > 2 && !lower.includes("nearby") && !lower.includes("restaurant")) {
        return {
          response: `You want to order from "${input}". Your order: ${selectedItem} — ₹${getItemPrice(selectedItem || "")}. Shall I confirm?`,
          nextState: "confirm",
          selectedRestaurant: input.trim(),
        };
      }
      return {
        response: `Please pick a restaurant. Nearby options: ${NEARBY_RESTAURANTS.map(r => r.name).join(", ")}.`,
        nextState: "restaurant_select",
        showRestaurants: true,
      };
    }

    case "confirm": {
      if (
        lower.includes("yes") ||
        lower.includes("confirm") ||
        lower.includes("sure") ||
        lower.includes("okay") ||
        lower.includes("ok") ||
        lower.includes("proceed")
      ) {
        return {
          response: `Order confirmed! Proceeding to payment for ${selectedItem} — ₹${getItemPrice(selectedItem || "")}. Please complete your payment below.`,
          nextState: "payment",
          showPayment: true,
        };
      }
      if (
        lower.includes("no") ||
        lower.includes("cancel") ||
        lower.includes("change")
      ) {
        return {
          response: `No problem. Let's start over. Here are the items: ${MENU_ITEMS.join(", ")}. What would you like?`,
          nextState: "menu",
        };
      }
      return {
        response: "Please say 'Yes' to confirm your order or 'No' to go back and change it.",
        nextState: "confirm",
      };
    }

    case "payment": {
      if (
        lower.includes("paid") ||
        lower.includes("done") ||
        lower.includes("completed") ||
        lower.includes("success")
      ) {
        return {
          response: `Payment received! Your ${selectedItem} from ${selectedRestaurant || "the restaurant"} is being prepared. Estimated delivery: 15-20 minutes. Thank you for using MITHRTI.AI! Say 'order again' for another order.`,
          nextState: "done",
        };
      }
      return {
        response: "Please complete the payment using the options below. Say 'done' once payment is complete.",
        nextState: "payment",
        showPayment: true,
      };
    }

    case "done": {
      if (
        lower.includes("order") ||
        lower.includes("again") ||
        lower.includes("another")
      ) {
        return {
          response: `Sure! Here are the items: ${MENU_ITEMS.join(", ")}. What would you like?`,
          nextState: "menu",
        };
      }
      return {
        response: "Thank you! Say 'order again' if you'd like to place another order.",
        nextState: "done",
      };
    }

    default:
      return {
        response: "Welcome! How can I help you?",
        nextState: "greeting",
      };
  }
}
