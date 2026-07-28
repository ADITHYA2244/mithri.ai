import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, X, ShoppingCart, Search, ArrowLeft, Volume2, VolumeX, Star, Clock, MapPin } from "lucide-react";
import MenuItemCard from "./MenuItemCard";
import CartDrawer from "./CartDrawer";
import CheckoutPage from "./CheckoutPage";
import VoiceIndicator from "./VoiceIndicator";
import { useVoice } from "@/hooks/useVoice";
import { useCart } from "@/lib/cartStore";
import { FOOD_ITEMS, CATEGORIES } from "@/lib/foodData";
import { supabase } from "@/integrations/supabase/client";

interface FoodAppProps {
  mode: "freshers" | "elderly" | "blind";
  onBack: () => void;
}

type AppView = "menu" | "checkout";

interface AIChatMessage {
  role: "user" | "assistant";
  content: string;
}

const FoodApp = ({ mode, onBack }: FoodAppProps) => {
  const [view, setView] = useState<AppView>("menu");
  const [activeCategory, setActiveCategory] = useState("all");
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voiceMessage, setVoiceMessage] = useState("");
  const [showVoiceFeedback, setShowVoiceFeedback] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [aiHistory, setAiHistory] = useState<AIChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const { addItem, getCount, getTotal } = useCart();
  const { isListening, transcript, startListening, stopListening, speak, isSpeaking, interruptSpeaking } = useVoice();
  const hasGreeted = useRef(false);
  const wasSpeaking = useRef(false);
  const processedTranscriptRef = useRef("");

  const isElderly = mode === "elderly";
  const isBlind = mode === "blind";
  const large = isElderly || isBlind;

  const safeSpeak = useCallback((text: string) => {
    if (voiceEnabled) return speak(text);
    return Promise.resolve();
  }, [voiceEnabled, speak]);

  // Initial greeting — go straight to menu
  useEffect(() => {
    if (!hasGreeted.current) {
      hasGreeted.current = true;
      if (isBlind) {
        safeSpeak("Welcome to MITHRTI.AI. Browse our menu and tell me what you'd like to eat. Say add pizza, add burger, or any item name. When you're ready, say checkout.");
      } else if (isElderly) {
        safeSpeak("Welcome! Tell me what food you'd like. Just say the name or say add pizza.");
      }
    }
  }, []);

  // Auto-listen after AI finishes speaking (for blind/elderly)
  useEffect(() => {
    if (mode === "freshers") return;
    const justFinished = wasSpeaking.current && !isSpeaking;
    wasSpeaking.current = isSpeaking;
    if (justFinished && !isListening) {
      setTimeout(() => startListening(), 300);
    }
  }, [isSpeaking, isListening, startListening, mode]);

  const processCommandRef = useRef<((text: string) => Promise<void>) | null>(null);

  useEffect(() => {
    if (!transcript || isListening || isProcessing) return;
    if (transcript === processedTranscriptRef.current) return;
    processedTranscriptRef.current = transcript;
    setLiveTranscript("");
    setIsProcessing(true);
    processCommandRef.current?.(transcript).finally(() => setIsProcessing(false));
  }, [transcript, isListening, isProcessing]);

  const processVoiceCommand = useCallback(async (text: string) => {
    const lower = text.toLowerCase();
    setVoiceMessage(text);
    setShowVoiceFeedback(true);
    setTimeout(() => setShowVoiceFeedback(false), 3000);

    // Add to cart
    const addMatch = lower.match(/add\s+(.+)/);
    if (addMatch) {
      const itemName = addMatch[1].trim();
      const found = FOOD_ITEMS.find(f => itemName.includes(f.name.toLowerCase()));
      if (found) {
        addItem(found);
        const reply = `Added ${found.name} to your cart for ${found.price} rupees. Your total is ${getTotal()} rupees. Say add more items or say checkout.`;
        setAiHistory(prev => [...prev, { role: "user", content: text }, { role: "assistant", content: reply }]);
        safeSpeak(reply);
        return;
      }
    }

    // Direct item names
    const directItem = FOOD_ITEMS.find(f => lower.includes(f.name.toLowerCase()));
    if (directItem) {
      addItem(directItem);
      const reply = `Added ${directItem.name} to your cart for ${directItem.price} rupees. Your total is ${getTotal()} rupees. Say more items or say checkout when ready.`;
      setAiHistory(prev => [...prev, { role: "user", content: text }, { role: "assistant", content: reply }]);
      safeSpeak(reply);
      return;
    }

    // Checkout
    if (lower.includes("checkout") || lower.includes("pay") || (lower.includes("order") && lower.includes("place"))) {
      if (getCount() > 0) {
        setView("checkout");
        safeSpeak("Taking you to checkout. You can pick a restaurant or we'll choose the best one for you.");
        return;
      } else {
        safeSpeak("Your cart is empty. Please add some items first.");
        return;
      }
    }

    // Cart
    if (lower.includes("cart") || lower.includes("what's in")) {
      if (getCount() === 0) {
        safeSpeak("Your cart is empty.");
      } else {
        setCartOpen(true);
        safeSpeak(`You have ${getCount()} items in your cart. Total is ${getTotal()} rupees.`);
      }
      return;
    }

    // AI conversational fallback
    try {
      const newHistory: AIChatMessage[] = [...aiHistory, { role: "user", content: text }];
      const { data } = await supabase.functions.invoke("kiosk-chat", {
        body: {
          messages: newHistory,
          mode,
        },
      });
      if (data?.reply) {
        setAiHistory([...newHistory, { role: "assistant", content: data.reply }]);
        safeSpeak(data.reply);
      }
    } catch {
      safeSpeak("Sorry, I didn't understand that. Try saying add pizza or checkout.");
    }
  }, [addItem, getCount, getTotal, safeSpeak, mode, aiHistory]);

  processCommandRef.current = processVoiceCommand;

  const handleMicToggle = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, stopListening, startListening]);

  const filteredItems = FOOD_ITEMS.filter((item) => {
    const matchCategory = activeCategory === "all" || item.category === activeCategory;
    const matchSearch = !searchQuery || item.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  if (view === "checkout") {
    return <CheckoutPage onBack={() => setView("menu")} large={large} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="p-2 rounded-xl glass-card text-muted-foreground hover:text-foreground">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className={`font-display font-bold ${large ? "text-2xl" : "text-lg"}`}>
                <span className="gradient-text">MITHRTI</span>
                <span className="text-foreground">.AI</span>
              </h1>
              <p className={`text-muted-foreground ${large ? "text-sm" : "text-xs"}`}>
                🍽️ Browse & order with voice
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {mode === "freshers" && (
              <button
                onClick={() => {
                  setVoiceEnabled(v => !v);
                  if (isSpeaking) window.speechSynthesis.cancel();
                }}
                className={`p-2 rounded-xl transition-all ${
                  voiceEnabled ? "glass-card text-primary" : "glass-card text-muted-foreground"
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            )}
            <motion.button
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-xl glass-card text-foreground hover:text-primary transition-colors"
              whileTap={{ scale: 0.9 }}
            >
              <ShoppingCart className={large ? "w-6 h-6" : "w-5 h-5"} />
              {getCount() > 0 && (
                <motion.span
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  key={getCount()}
                >
                  {getCount()}
                </motion.span>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Content — Menu directly */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {/* Search */}
          {!isBlind && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search food..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full rounded-xl glass-card pl-10 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 ${
                  large ? "pr-4 py-3.5 text-lg" : "pr-4 py-2.5 text-sm"
                }`}
              />
            </div>
          )}

          {/* Categories */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {CATEGORIES.map((cat) => (
              <motion.button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-full transition-all ${
                  activeCategory === cat.id
                    ? "text-primary-foreground"
                    : "glass-card text-muted-foreground hover:text-foreground"
                } ${large ? "px-5 py-3 text-base" : "px-4 py-2 text-sm"}`}
                style={
                  activeCategory === cat.id
                    ? { background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }
                    : undefined
                }
                whileTap={{ scale: 0.95 }}
              >
                <span>{cat.emoji}</span>
                <span className="font-medium">{cat.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Food Grid */}
          <div className={`grid gap-4 ${large ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"}`}>
            {filteredItems.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <MenuItemCard item={item} large={large} />
              </motion.div>
            ))}
          </div>

          {filteredItems.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className={large ? "text-xl" : "text-base"}>No items found</p>
            </div>
          )}
        </motion.div>
      </main>

      {/* Floating Cart Bar */}
      <AnimatePresence>
        {getCount() > 0 && (
          <motion.div
            className="sticky bottom-0 z-20 p-4 bg-background/80 backdrop-blur-xl border-t border-border/50"
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
          >
            <div className="max-w-5xl mx-auto flex items-center justify-between">
              <div>
                <p className={`font-display font-bold text-foreground ${large ? "text-xl" : "text-base"}`}>
                  {getCount()} item{getCount() > 1 ? "s" : ""} • <span className="gradient-text">₹{getTotal()}</span>
                </p>
              </div>
              <motion.button
                onClick={() => setView("checkout")}
                className={`rounded-xl font-display font-bold text-primary-foreground glow-primary ${large ? "px-8 py-4 text-lg" : "px-6 py-3 text-base"}`}
                style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Checkout →
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice Feedback Toast */}
      <AnimatePresence>
        {showVoiceFeedback && (
          <motion.div
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 glass-card rounded-full px-6 py-3 flex items-center gap-3"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Mic className="w-4 h-4 text-primary" />
            <span className="text-sm text-foreground font-medium">"{voiceMessage}"</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Transcript Display */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            className="fixed bottom-44 left-1/2 -translate-x-1/2 z-30 glass-card rounded-2xl px-5 py-3 max-w-sm text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
          >
            <p className="text-xs text-muted-foreground mb-1">🎤 Listening...</p>
            {liveTranscript && (
              <p className="text-sm text-foreground font-medium">{liveTranscript}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Voice Button */}
      <motion.button
        onClick={handleMicToggle}
        className={`fixed z-30 rounded-full flex items-center justify-center text-primary-foreground shadow-2xl ${
          isListening ? "glow-secondary" : isSpeaking ? "glow-primary" : "glow-primary"
        } ${large ? "w-20 h-20 bottom-28 right-6" : "w-16 h-16 bottom-24 right-4"}`}
        style={{
          background: isListening
            ? "linear-gradient(135deg, hsl(350 70% 55%), hsl(280 60% 50%))"
            : isSpeaking
              ? "linear-gradient(135deg, hsl(150 60% 45%), hsl(180 60% 40%))"
              : "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))"
        }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        animate={isListening ? { scale: [1, 1.15, 1] } : isSpeaking ? { scale: [1, 1.08, 1] } : {}}
        transition={isListening || isSpeaking ? { duration: 1, repeat: Infinity } : {}}
      >
        {isListening ? (
          <MicOff className={large ? "w-8 h-8" : "w-6 h-6"} />
        ) : isSpeaking ? (
          <Volume2 className={large ? "w-8 h-8" : "w-6 h-6"} />
        ) : (
          <Mic className={large ? "w-8 h-8" : "w-6 h-6"} />
        )}
      </motion.button>

      {/* Voice Status Indicator */}
      {(isListening || isSpeaking) && (
        <div className={`fixed z-30 left-1/2 -translate-x-1/2 ${large ? "bottom-32" : "bottom-28"}`}>
          <VoiceIndicator isListening={isListening} isSpeaking={isSpeaking} />
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setView("checkout");
        }}
        large={large}
      />
    </div>
  );
};

export default FoodApp;
