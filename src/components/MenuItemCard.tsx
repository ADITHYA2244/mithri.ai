import { motion } from "framer-motion";
import { Plus, Minus, Star } from "lucide-react";
import type { FoodItem } from "@/lib/foodData";
import { useCart } from "@/lib/cartStore";

interface MenuItemCardProps {
  item: FoodItem;
  large?: boolean;
}

const MenuItemCard = ({ item, large }: MenuItemCardProps) => {
  const { items, addItem, updateQuantity } = useCart();
  const cartItem = items.find((i) => i.food.id === item.id);
  const qty = cartItem?.quantity ?? 0;

  return (
    <motion.div
      className="glass-card rounded-2xl overflow-hidden group hover:border-primary/30 transition-all"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
    >
      {/* Image */}
      <div className="relative overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          width={512}
          height={512}
          className={`w-full object-cover group-hover:scale-105 transition-transform duration-500 ${large ? "h-48" : "h-36"}`}
        />
        {/* Veg/Non-veg badge */}
        <div className={`absolute top-2 left-2 w-5 h-5 rounded border-2 flex items-center justify-center ${
          item.veg ? "border-green-500" : "border-red-500"
        }`}>
          <div className={`w-2 h-2 rounded-full ${item.veg ? "bg-green-500" : "bg-red-500"}`} />
        </div>
        {/* Rating */}
        <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded-full bg-background/80 backdrop-blur-sm">
          <Star className="w-3 h-3 text-accent fill-accent" />
          <span className="text-xs font-medium text-foreground">{item.rating}</span>
        </div>
      </div>

      {/* Info */}
      <div className={`p-3 ${large ? "p-4" : ""}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className={`font-display font-bold text-foreground truncate ${large ? "text-xl" : "text-base"}`}>
              {item.name}
            </h3>
            <p className={`text-muted-foreground line-clamp-1 ${large ? "text-sm" : "text-xs"}`}>
              {item.description}
            </p>
            <p className={`text-muted-foreground mt-1 ${large ? "text-xs" : "text-[10px]"}`}>
              ⏱ {item.prepTime}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3">
          <span className={`font-bold text-primary ${large ? "text-xl" : "text-lg"}`}>
            ₹{item.price}
          </span>

          {qty === 0 ? (
            <motion.button
              onClick={() => addItem(item)}
              className={`rounded-xl font-display font-bold text-primary-foreground transition-all ${large ? "px-6 py-3 text-base" : "px-4 py-2 text-sm"}`}
              style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
            >
              ADD
            </motion.button>
          ) : (
            <div className="flex items-center gap-2">
              <motion.button
                onClick={() => updateQuantity(item.id, qty - 1)}
                className={`rounded-lg bg-muted text-foreground hover:bg-primary/20 transition-colors ${large ? "w-10 h-10" : "w-8 h-8"} flex items-center justify-center`}
                whileTap={{ scale: 0.9 }}
              >
                <Minus className="w-4 h-4" />
              </motion.button>
              <span className={`font-bold text-foreground min-w-[24px] text-center ${large ? "text-lg" : "text-base"}`}>
                {qty}
              </span>
              <motion.button
                onClick={() => addItem(item)}
                className={`rounded-lg text-primary-foreground transition-colors ${large ? "w-10 h-10" : "w-8 h-8"} flex items-center justify-center`}
                style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}
                whileTap={{ scale: 0.9 }}
              >
                <Plus className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default MenuItemCard;
