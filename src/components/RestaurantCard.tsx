import { motion } from "framer-motion";
import { Star, Clock, MapPin } from "lucide-react";
import type { Restaurant } from "@/lib/foodData";

interface RestaurantCardProps {
  restaurant: Restaurant;
  selected: boolean;
  onSelect: (r: Restaurant) => void;
  large?: boolean;
}

const RestaurantCard = ({ restaurant, selected, onSelect, large }: RestaurantCardProps) => (
  <motion.button
    onClick={() => onSelect(restaurant)}
    className={`flex items-center gap-4 rounded-2xl p-4 text-left transition-all duration-200 w-full ${
      selected
        ? "bg-primary/15 border-2 border-primary"
        : "glass-card hover:border-primary/30"
    } ${large ? "p-6" : ""}`}
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
  >
    <span className={`${large ? "text-5xl" : "text-3xl"}`}>{restaurant.icon}</span>
    <div className="flex-1 min-w-0">
      <p className={`font-display font-bold text-foreground ${large ? "text-xl" : "text-base"}`}>
        {restaurant.name}
      </p>
      <p className={`text-muted-foreground ${large ? "text-sm" : "text-xs"}`}>
        {restaurant.cuisines.join(" • ")}
      </p>
      <div className={`flex items-center gap-3 mt-1 ${large ? "text-sm" : "text-xs"}`}>
        <span className="flex items-center gap-1 text-accent">
          <Star className="w-3 h-3 fill-accent" /> {restaurant.rating}
        </span>
        <span className="flex items-center gap-1 text-muted-foreground">
          <MapPin className="w-3 h-3" /> {restaurant.distance}
        </span>
        <span className="flex items-center gap-1 text-muted-foreground">
          <Clock className="w-3 h-3" /> {restaurant.deliveryTime}
        </span>
      </div>
    </div>
    {selected && (
      <motion.div
        className="w-6 h-6 rounded-full bg-primary flex items-center justify-center"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
      >
        <span className="text-primary-foreground text-xs">✓</span>
      </motion.div>
    )}
  </motion.button>
);

export default RestaurantCard;
