import pizzaImg from "@/assets/food-pizza.jpg";
import burgerImg from "@/assets/food-burger.jpg";
import dosaImg from "@/assets/food-dosa.jpg";
import pastaImg from "@/assets/food-pasta.jpg";
import sandwichImg from "@/assets/food-sandwich.jpg";
import biryaniImg from "@/assets/food-biryani.jpg";
import friedriceImg from "@/assets/food-friedrice.jpg";
import noodlesImg from "@/assets/food-noodles.jpg";

export interface FoodItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  prepTime: string;
  description: string;
  veg: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  distance: string;
  rating: number;
  deliveryTime: string;
  icon: string;
  cuisines: string[];
}

export interface CartItem {
  food: FoodItem;
  quantity: number;
  restaurant: Restaurant;
}

export const CATEGORIES = [
  { id: "all", label: "All", emoji: "🍽️" },
  { id: "indian", label: "Indian", emoji: "🍛" },
  { id: "italian", label: "Italian", emoji: "🍕" },
  { id: "chinese", label: "Chinese", emoji: "🥡" },
  { id: "fast-food", label: "Fast Food", emoji: "🍔" },
  { id: "snacks", label: "Snacks", emoji: "🥪" },
];

export const FOOD_ITEMS: FoodItem[] = [
  { id: "pizza", name: "Pizza", price: 199, image: pizzaImg, category: "italian", rating: 4.5, prepTime: "15-20 min", description: "Cheesy margherita with fresh basil", veg: true },
  { id: "burger", name: "Burger", price: 149, image: burgerImg, category: "fast-food", rating: 4.3, prepTime: "10-15 min", description: "Juicy patty with lettuce & cheese", veg: false },
  { id: "dosa", name: "Dosa", price: 89, image: dosaImg, category: "indian", rating: 4.6, prepTime: "10-12 min", description: "Crispy golden dosa with chutney", veg: true },
  { id: "pasta", name: "Pasta", price: 179, image: pastaImg, category: "italian", rating: 4.2, prepTime: "15-18 min", description: "Creamy spaghetti with herbs", veg: true },
  { id: "sandwich", name: "Sandwich", price: 129, image: sandwichImg, category: "snacks", rating: 4.1, prepTime: "8-10 min", description: "Club sandwich with grilled chicken", veg: false },
  { id: "biryani", name: "Biryani", price: 219, image: biryaniImg, category: "indian", rating: 4.7, prepTime: "20-25 min", description: "Aromatic saffron rice with spices", veg: false },
  { id: "friedrice", name: "Fried Rice", price: 159, image: friedriceImg, category: "chinese", rating: 4.3, prepTime: "12-15 min", description: "Wok-tossed rice with vegetables", veg: true },
  { id: "noodles", name: "Noodles", price: 139, image: noodlesImg, category: "chinese", rating: 4.4, prepTime: "10-15 min", description: "Stir-fried noodles with veggies", veg: true },
];

export const RESTAURANTS: Restaurant[] = [
  { id: "spice-garden", name: "Spice Garden", distance: "0.3 km", rating: 4.5, deliveryTime: "15-20 min", icon: "🍛", cuisines: ["Indian", "Chinese"] },
  { id: "pizza-palace", name: "Pizza Palace", distance: "0.5 km", rating: 4.2, deliveryTime: "20-25 min", icon: "🍕", cuisines: ["Italian", "Fast Food"] },
  { id: "burger-barn", name: "Burger Barn", distance: "0.8 km", rating: 4.7, deliveryTime: "15-20 min", icon: "🍔", cuisines: ["Fast Food", "Snacks"] },
  { id: "dragon-wok", name: "Dragon Wok", distance: "1.0 km", rating: 4.3, deliveryTime: "25-30 min", icon: "🥡", cuisines: ["Chinese", "Thai"] },
  { id: "dosa-hut", name: "Dosa Hut", distance: "0.4 km", rating: 4.6, deliveryTime: "10-15 min", icon: "🥞", cuisines: ["Indian", "South Indian"] },
];

export function getItemPrice(item: string): number {
  const found = FOOD_ITEMS.find(f => f.name.toLowerCase() === item.toLowerCase());
  return found?.price ?? 99;
}
