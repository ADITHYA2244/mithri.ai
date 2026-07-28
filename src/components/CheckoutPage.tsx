import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, CreditCard, CheckCircle2, MapPin, Shuffle, Star, Loader2 } from "lucide-react";
import { useCart } from "@/lib/cartStore";
import { RESTAURANTS, type Restaurant } from "@/lib/foodData";
import { supabase } from "@/integrations/supabase/client";
import OrderTracking from "./OrderTracking";
import { toast } from "sonner";

interface CheckoutPageProps {
  onBack: () => void;
  large?: boolean;
}

const CheckoutPage = ({ onBack, large }: CheckoutPageProps) => {
  const { items, getTotal, selectedRestaurant, setRestaurant, clearCart } = useCart();
  const [step, setStep] = useState<"restaurant" | "payment">(selectedRestaurant ? "payment" : "restaurant");
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const handlePickRandom = () => {
    const random = RESTAURANTS[Math.floor(Math.random() * RESTAURANTS.length)];
    setRestaurant(random);
    setStep("payment");
  };

  const handlePickRestaurant = (r: Restaurant) => {
    setRestaurant(r);
    setStep("payment");
  };

  const handleStripeCheckout = async () => {
    setCheckoutLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          items: items.map((i) => ({
            name: i.food.name,
            price: i.food.price,
            quantity: i.quantity,
          })),
          restaurantName: selectedRestaurant?.name || "Unknown",
        },
      });

      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to create checkout session");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handlePay = (method: string) => {
    setPaymentMethod(method);
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setPaid(true);
      setTimeout(() => setShowTracking(true), 1500);
    }, 2000);
  };

  if (showTracking) {
    const itemNames = items.map(i => `${i.food.name} x${i.quantity}`).join(", ");
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <OrderTracking
          item={itemNames}
          restaurant={selectedRestaurant?.name || "Restaurant"}
          price={getTotal()}
          onOrderAgain={() => {
            clearCart();
            onBack();
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-lg mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <motion.button
          onClick={() => {
            if (step === "payment" && !selectedRestaurant) {
              setStep("restaurant");
            } else {
              onBack();
            }
          }}
          className="p-2 rounded-xl glass-card text-muted-foreground hover:text-foreground"
          whileTap={{ scale: 0.9 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
        <h1 className={`font-display font-bold text-foreground ${large ? "text-3xl" : "text-2xl"}`}>
          {step === "restaurant" ? "Choose Restaurant" : "Checkout"}
        </h1>
      </div>

      {/* Step 1: Restaurant preference */}
      <AnimatePresence mode="wait">
        {step === "restaurant" && (
          <motion.div
            key="restaurant-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            <p className={`text-muted-foreground ${large ? "text-lg" : "text-base"}`}>
              Do you have a preferred restaurant, or should we pick the best one for you?
            </p>

            {/* Random / Best match option */}
            <motion.button
              onClick={handlePickRandom}
              className={`w-full flex items-center gap-4 rounded-2xl glass-card hover:border-primary/40 transition-all text-left ${large ? "p-6" : "p-4"}`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}>
                <Shuffle className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <p className={`font-display font-bold text-foreground ${large ? "text-xl" : "text-base"}`}>
                  Pick the best for me! 🎲
                </p>
                <p className={`text-muted-foreground ${large ? "text-sm" : "text-xs"}`}>
                  We'll choose the nearest top-rated restaurant
                </p>
              </div>
            </motion.button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">or pick one</span>
              <div className="h-px flex-1 bg-border" />
            </div>

            {/* Restaurant list */}
            <div className="space-y-3">
              {RESTAURANTS.map((r, i) => (
                <motion.button
                  key={r.id}
                  onClick={() => handlePickRestaurant(r)}
                  className={`w-full flex items-center gap-4 rounded-2xl glass-card hover:border-primary/40 transition-all text-left ${large ? "p-5" : "p-4"}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ x: 4 }}
                >
                  <span className="text-3xl">{r.cuisines.includes("Indian") ? "🍛" : r.cuisines.includes("Italian") ? "🍕" : r.cuisines.includes("Chinese") ? "🥡" : "🍔"}</span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-foreground ${large ? "text-lg" : "text-sm"}`}>{r.name}</p>
                    <p className={`text-muted-foreground ${large ? "text-sm" : "text-xs"}`}>
                      {r.distance} • {r.deliveryTime}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-accent fill-accent" />
                    <span className={`text-muted-foreground font-medium ${large ? "text-sm" : "text-xs"}`}>{r.rating}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Step 2: Order summary + payment */}
        {step === "payment" && (
          <motion.div
            key="payment-step"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {/* Order Summary */}
            <div className="glass-card rounded-2xl p-5 mb-6 space-y-3">
              <h2 className={`font-display font-semibold text-muted-foreground uppercase tracking-wider ${large ? "text-sm" : "text-xs"}`}>
                Order Summary
              </h2>
              {items.map((item) => (
                <div key={item.food.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={item.food.image} alt={item.food.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div>
                      <p className={`font-medium text-foreground ${large ? "text-lg" : "text-sm"}`}>
                        {item.food.name} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className={`font-bold text-foreground ${large ? "text-lg" : "text-sm"}`}>
                    ₹{item.food.price * item.quantity}
                  </span>
                </div>
              ))}
              <div className="h-px bg-border" />
              <div className="flex items-center justify-between">
                <span className={`font-display font-bold text-foreground ${large ? "text-xl" : "text-base"}`}>Total</span>
                <span className={`font-display font-bold gradient-text ${large ? "text-3xl" : "text-2xl"}`}>₹{getTotal()}</span>
              </div>
              {selectedRestaurant && (
                <button
                  onClick={() => setStep("restaurant")}
                  className={`flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors ${large ? "text-sm" : "text-xs"}`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  From {selectedRestaurant.name} • {selectedRestaurant.deliveryTime}
                  <span className="text-primary underline ml-1">Change</span>
                </button>
              )}
            </div>

            {/* Payment */}
            {!paid && !processing && (
              <motion.div className="space-y-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className={`font-display font-semibold text-foreground ${large ? "text-xl" : "text-lg"}`}>
                  Payment
                </h2>
                <motion.button
                  onClick={handleStripeCheckout}
                  disabled={checkoutLoading}
                  className={`w-full flex items-center justify-center gap-3 rounded-2xl glass-card hover:border-primary/40 transition-all ${large ? "p-6" : "p-4"}`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {checkoutLoading ? (
                    <Loader2 className={`animate-spin text-primary ${large ? "w-8 h-8" : "w-6 h-6"}`} />
                  ) : (
                    <CreditCard className={`text-primary ${large ? "w-8 h-8" : "w-6 h-6"}`} />
                  )}
                  <span className={`font-display font-bold text-foreground ${large ? "text-xl" : "text-base"}`}>
                    {checkoutLoading ? "Redirecting..." : "Pay with Stripe"}
                  </span>
                </motion.button>
                <p className={`text-center text-muted-foreground ${large ? "text-sm" : "text-xs"}`}>
                  Secure payment powered by Stripe
                </p>
              </motion.div>
            )}

            {processing && (
              <motion.div className="flex flex-col items-center gap-4 py-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="w-12 h-12 border-3 border-primary border-t-transparent rounded-full animate-spin" />
                <p className={`text-muted-foreground ${large ? "text-xl" : "text-base"}`}>Processing payment...</p>
              </motion.div>
            )}

            {paid && !showTracking && (
              <motion.div
                className="flex flex-col items-center gap-4 py-12"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring" }}
              >
                <CheckCircle2 className="w-20 h-20 text-primary" />
                <p className={`font-display font-bold text-primary ${large ? "text-2xl" : "text-xl"}`}>Payment Successful!</p>
                <p className="text-muted-foreground">Preparing your order...</p>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CheckoutPage;
