import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Clock, ChefHat, Bike, PartyPopper } from "lucide-react";

interface OrderTrackingProps {
  item: string;
  restaurant: string;
  price: number;
  onOrderAgain: () => void;
}

const stages = [
  { icon: CheckCircle2, label: "Order Confirmed", time: "Just now" },
  { icon: ChefHat, label: "Being Prepared", time: "~5 min" },
  { icon: Bike, label: "On the Way", time: "~10 min" },
  { icon: PartyPopper, label: "Delivered!", time: "~15 min" },
];

const OrderTracking = ({ item, restaurant, price, onOrderAgain }: OrderTrackingProps) => {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    const timers = [
      setTimeout(() => setCurrentStage(1), 5000),
      setTimeout(() => setCurrentStage(2), 12000),
      setTimeout(() => setCurrentStage(3), 20000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      className="flex flex-col items-center gap-6 w-full max-w-md mx-auto py-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      {/* Order Summary Card */}
      <div className="w-full glass-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-muted-foreground">Your Order</p>
            <p className="text-xl font-display font-bold text-foreground">{item}</p>
            <p className="text-sm text-muted-foreground">from {restaurant}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary">₹{price}</p>
          </div>
        </div>

        {/* Progress Tracker */}
        <div className="space-y-4 mt-6">
          {stages.map((stage, i) => {
            const isComplete = i <= currentStage;
            const isCurrent = i === currentStage;

            return (
              <motion.div
                key={stage.label}
                className="flex items-center gap-4"
                initial={{ opacity: 0.3 }}
                animate={{ opacity: isComplete ? 1 : 0.3 }}
                transition={{ duration: 0.5 }}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-500 ${
                  isComplete
                    ? "bg-primary/20 text-primary"
                    : "bg-muted text-muted-foreground"
                } ${isCurrent ? "glow-primary scale-110" : ""}`}>
                  <stage.icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${isComplete ? "text-foreground" : "text-muted-foreground"}`}>
                    {stage.label}
                  </p>
                </div>
                {isCurrent && (
                  <motion.div
                    animate={{ opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <Clock className="w-4 h-4 text-primary" />
                  </motion.div>
                )}
                {isComplete && !isCurrent && (
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                )}
                {i < stages.length - 1 && isComplete && (
                  <div className="absolute left-[19px] mt-10 w-0.5 h-4 bg-primary/30" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Order Again Button */}
      {currentStage >= 3 && (
        <motion.button
          onClick={onOrderAgain}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl font-display font-bold text-primary-foreground glow-primary"
          style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          🔄 Order Again
        </motion.button>
      )}
    </motion.div>
  );
};

export default OrderTracking;
