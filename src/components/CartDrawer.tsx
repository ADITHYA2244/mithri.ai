import { motion, AnimatePresence } from "framer-motion";
import { X, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cartStore";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  onCheckout: () => void;
  large?: boolean;
}

const CartDrawer = ({ open, onClose, onCheckout, large }: CartDrawerProps) => {
  const { items, updateQuantity, removeItem, clearCart, getTotal, getCount } = useCart();

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* Drawer */}
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l border-border z-50 flex flex-col"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-primary" />
                <h2 className={`font-display font-bold text-foreground ${large ? "text-2xl" : "text-lg"}`}>
                  Your Cart ({getCount()})
                </h2>
              </div>
              <button onClick={onClose} className="p-2 rounded-xl glass-card text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground">
                  <ShoppingBag className="w-16 h-16 opacity-30" />
                  <p className={`font-medium ${large ? "text-xl" : "text-base"}`}>Your cart is empty</p>
                  <p className={large ? "text-base" : "text-sm"}>Add some delicious items!</p>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.food.id}
                    className="glass-card rounded-xl p-3 flex items-center gap-3"
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <img
                      src={item.food.image}
                      alt={item.food.name}
                      className={`rounded-lg object-cover ${large ? "w-20 h-20" : "w-16 h-16"}`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`font-display font-bold text-foreground ${large ? "text-lg" : "text-sm"}`}>
                        {item.food.name}
                      </p>
                      <p className={`text-primary font-bold ${large ? "text-base" : "text-sm"}`}>
                        ₹{item.food.price * item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <motion.button
                        onClick={() => updateQuantity(item.food.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-foreground"
                        whileTap={{ scale: 0.9 }}
                      >
                        <Minus className="w-3 h-3" />
                      </motion.button>
                      <span className="font-bold text-foreground min-w-[20px] text-center">{item.quantity}</span>
                      <motion.button
                        onClick={() => updateQuantity(item.food.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary"
                        whileTap={{ scale: 0.9 }}
                      >
                        <Plus className="w-3 h-3" />
                      </motion.button>
                    </div>
                    <motion.button
                      onClick={() => removeItem(item.food.id)}
                      className="p-2 text-destructive/60 hover:text-destructive transition-colors"
                      whileTap={{ scale: 0.9 }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="p-4 border-t border-border space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-muted-foreground ${large ? "text-lg" : "text-sm"}`}>Total</span>
                  <span className={`font-display font-bold gradient-text ${large ? "text-3xl" : "text-2xl"}`}>
                    ₹{getTotal()}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={clearCart}
                    className={`rounded-xl glass-card text-muted-foreground hover:text-destructive transition-colors ${large ? "px-5 py-3" : "px-4 py-2.5"} text-sm font-medium`}
                  >
                    Clear
                  </button>
                  <motion.button
                    onClick={onCheckout}
                    className={`flex-1 rounded-xl font-display font-bold text-primary-foreground ${large ? "py-4 text-lg" : "py-3 text-base"}`}
                    style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Checkout • ₹{getTotal()}
                  </motion.button>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
