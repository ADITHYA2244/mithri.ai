import { useState, useEffect, useRef, useCallback, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, MicOff, CreditCard, Smartphone, Banknote, CheckCircle2, Volume2, VolumeX, ArrowLeft, Star } from "lucide-react";
import ChatMessage from "./ChatMessage";
import VoiceIndicator from "./VoiceIndicator";
import OrderTracking from "./OrderTracking";
import { useVoice } from "@/hooks/useVoice";
import { processInput, KioskState, NEARBY_RESTAURANTS, MENU_ITEMS, getItemPrice } from "@/lib/kioskLogic";
import { supabase } from "@/integrations/supabase/client";

interface Message {
  role: "user" | "system";
  text: string;
}

interface AIChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface KioskChatProps {
  mode?: "freshers" | "elderly" | "blind";
  onBack?: () => void;
}

const KioskChat = ({ mode = "freshers", onBack }: KioskChatProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [aiHistory, setAiHistory] = useState<AIChatMessage[]>([]);
  const [textInput, setTextInput] = useState("");
  const [kioskState, setKioskState] = useState<KioskState>("greeting");
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState<string | null>(null);
  const [showRestaurants, setShowRestaurants] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showTracking, setShowTracking] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [useAI, setUseAI] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasGreeted = useRef(false);
  const wasSpeaking = useRef(false);
  const wasListening = useRef(false);

  const isElderly = mode === "elderly";
  const isBlind = mode === "blind";
  const isManualMic = mode === "freshers";
  const { isListening, transcript, startListening, stopListening, speak, isSpeaking } = useVoice();

  const safeSpeak = useCallback((text: string): Promise<void> => {
    if (voiceEnabled) return speak(text);
    return Promise.resolve();
  }, [voiceEnabled, speak]);

  const addMessage = useCallback((role: "user" | "system", text: string) => {
    setMessages((prev) => [...prev, { role, text }]);
  }, []);

  const getAIResponse = useCallback(async (userText: string): Promise<string> => {
    const newHistory: AIChatMessage[] = [...aiHistory, { role: "user", content: userText }];
    try {
      const { data, error } = await supabase.functions.invoke("kiosk-chat", {
        body: { messages: newHistory, mode },
      });
      if (error) throw error;
      const reply = data?.reply || "Sorry, I couldn't process that. Could you try again?";
      setAiHistory([...newHistory, { role: "assistant", content: reply }]);
      return reply;
    } catch (err) {
      console.error("AI response error:", err);
      return "Sorry, I'm having trouble connecting. Let me help you with the menu instead!";
    }
  }, [aiHistory, mode]);

  const handleUserInput = useCallback(async (text: string) => {
    addMessage("user", text);
    setProcessing(true);

    if (useAI) {
      const aiReply = await getAIResponse(text);
      addMessage("system", aiReply);

      const lower = text.toLowerCase();
      const replyLower = aiReply.toLowerCase();
      const MENU_KEYWORDS = ["pizza", "burger", "dosa", "pasta", "sandwich", "biryani", "fried rice", "noodles"];

      const foundItem = MENU_KEYWORDS.find(item => lower.includes(item));
      if (foundItem) {
        const capitalized = foundItem === "fried rice" ? "Fried Rice" : foundItem.charAt(0).toUpperCase() + foundItem.slice(1);
        setSelectedItem(capitalized);
      }

      const foundRestaurant = NEARBY_RESTAURANTS.find(r => lower.includes(r.name.toLowerCase()));
      if (foundRestaurant) {
        setSelectedRestaurant(foundRestaurant.name);
        setShowRestaurants(false);
      }

      const mentionsRestaurants = replyLower.includes("restaurant") || replyLower.includes("nearby") || replyLower.includes("which restaurant");
      const hasSelectedRestaurant = !!foundRestaurant || (selectedRestaurant && !mentionsRestaurants);
      if (mentionsRestaurants && !hasSelectedRestaurant) {
        setShowRestaurants(true);
        setKioskState("restaurant_select");
      } else if (foundRestaurant) {
        setShowRestaurants(false);
        setKioskState("confirm");
      }

      const mentionsPayment = replyLower.includes("payment") || replyLower.includes("pay now") || replyLower.includes("proceed to pay");
      const mentionsConfirm = replyLower.includes("confirm") || replyLower.includes("shall i");
      if (mentionsPayment) {
        setShowPayment(true);
        setKioskState("payment");
      } else if (mentionsConfirm && !mentionsRestaurants) {
        setKioskState("confirm");
      }

      const mentionsMenu = replyLower.includes("what would you like") || replyLower.includes("choose from") || replyLower.includes("menu");
      if (mentionsMenu && !foundItem && !mentionsRestaurants) {
        setKioskState("menu");
      }

      if (replyLower.includes("being prepared") || replyLower.includes("on its way") || replyLower.includes("thank you for")) {
        setKioskState("done");
        setShowPayment(false);
        setShowTracking(true);
      }

      if (lower.includes("paid") || lower.includes("payment completed")) {
        setShowPayment(false);
      }

      safeSpeak(aiReply).then(() => setProcessing(false));
    } else {
      const result = processInput(text, kioskState, selectedItem, selectedRestaurant);
      addMessage("system", result.response);
      setKioskState(result.nextState);
      if (result.selectedItem) setSelectedItem(result.selectedItem);
      if (result.selectedRestaurant) setSelectedRestaurant(result.selectedRestaurant);
      setShowRestaurants(!!result.showRestaurants);
      setShowPayment(!!result.showPayment);
      if (!result.showPayment) setPaymentMethod(null);
      if (result.nextState === "done") setShowTracking(true);
      safeSpeak(result.response).then(() => setProcessing(false));
    }
  }, [useAI, getAIResponse, addMessage, kioskState, selectedItem, selectedRestaurant, safeSpeak]);

  useEffect(() => {
    if (!hasGreeted.current) {
      hasGreeted.current = true;
      if (useAI) {
        setProcessing(true);
        const greetPrompt = isBlind
          ? "Hello, I am a visually impaired user. Greet me warmly. Explain that I can use voice commands for everything. Ask what I'd like to eat."
          : isElderly
            ? "Hello, I am an elderly user. Greet me warmly and simply. Ask what I'd like to eat in a very simple way."
            : "Hello, I just opened the app. Greet me and ask what I'd like to eat.";
        getAIResponse(greetPrompt).then((reply) => {
          addMessage("system", reply);
          safeSpeak(reply).then(() => setProcessing(false));
        });
      } else {
        const greeting = isElderly
          ? "Hello! Welcome! I'll help you order food easily. Just tell me what you'd like to eat!"
          : "Hi there! I can help you order food step by step. Just say 'I want to order food' or 'I'm hungry' to get started!";
        addMessage("system", greeting);
        safeSpeak(greeting);
      }
    }
  }, [addMessage, safeSpeak, useAI, getAIResponse, isElderly, isBlind]);

  // Auto-restart listening (elderly, blind)
  useEffect(() => {
    if (isManualMic) return;
    const justFinishedSpeaking = wasSpeaking.current && !isSpeaking;
    wasSpeaking.current = isSpeaking;
    if (!justFinishedSpeaking || processing || isListening) return;
    const timer = window.setTimeout(() => startListening(), 900);
    return () => window.clearTimeout(timer);
  }, [isSpeaking, processing, isListening, startListening, isManualMic]);

  useEffect(() => {
    if (isManualMic) return;
    const justStoppedListening = wasListening.current && !isListening;
    wasListening.current = isListening;
    if (!justStoppedListening || isSpeaking || processing || transcript) return;
    const timer = window.setTimeout(() => startListening(), 1200);
    return () => window.clearTimeout(timer);
  }, [isListening, isSpeaking, processing, transcript, startListening, isManualMic]);

  useEffect(() => {
    if (transcript && !isListening && !processing) handleUserInput(transcript);
  }, [transcript, isListening]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, showRestaurants, showPayment]);

  const handleTextSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    const text = textInput.trim();
    if (!text || processing || isSpeaking) return;
    setTextInput("");
    handleUserInput(text);
  }, [textInput, processing, isSpeaking, handleUserInput]);

  const handleRestaurantSelect = useCallback((name: string) => {
    if (processing || isSpeaking) return;
    handleUserInput(name);
  }, [processing, isSpeaking, handleUserInput]);

  const handlePayment = useCallback((method: string) => {
    setPaymentMethod(method);
    setPaymentProcessing(true);
    setTimeout(() => {
      setPaymentProcessing(false);
      handleUserInput("Payment completed via " + method);
    }, 2000);
  }, [handleUserInput]);

  const handleQuickReply = useCallback((text: string) => {
    if (processing || isSpeaking) return;
    handleUserInput(text);
  }, [processing, isSpeaking, handleUserInput]);

  const handleOrderAgain = useCallback(() => {
    setShowTracking(false);
    setKioskState("greeting");
    setSelectedItem(null);
    setSelectedRestaurant(null);
    setPaymentMethod(null);
    setMessages([]);
    setAiHistory([]);
    hasGreeted.current = false;
  }, []);

  const statusText = isListening
    ? (isElderly || isBlind ? "🎤 I'm listening..." : "Listening...")
    : isSpeaking
      ? (isElderly || isBlind ? "🔊 Speaking..." : "Speaking...")
      : processing
        ? (isElderly || isBlind ? "⏳ Please wait..." : "Thinking...")
        : isElderly || isBlind
          ? "🎤 Speak anytime or tap a button"
          : "";

  const elderlyText = isElderly ? "text-lg md:text-xl" : "text-sm md:text-base";
  const elderlyBtn = isElderly || isBlind ? "text-lg px-6 py-4" : "text-sm px-4 py-2";
  const elderlyBtnSmall = isElderly || isBlind ? "text-base px-5 py-3" : "text-sm px-3 py-2";

  // Show tracking screen
  if (showTracking && selectedItem && selectedRestaurant) {
    return (
      <div className="flex flex-col h-screen max-w-2xl mx-auto px-4 py-6">
        <div className="text-center mb-4">
          <h1 className="text-2xl font-display font-bold">
            <span className="gradient-text">MITHRTI</span>
            <span className="text-foreground">.AI</span>
          </h1>
        </div>
        <OrderTracking
          item={selectedItem}
          restaurant={selectedRestaurant}
          price={getItemPrice(selectedItem)}
          onOrderAgain={handleOrderAgain}
        />
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-screen max-w-2xl mx-auto px-4 ${isElderly || isBlind ? "py-4" : "py-6"}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex-1 flex items-center">
          {onBack && (
            <button
              onClick={onBack}
              className="p-2 rounded-xl glass-card text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="text-center">
          <h1 className={`font-display font-bold tracking-tight ${isElderly ? "text-3xl md:text-4xl" : "text-2xl"}`}>
            <span className="gradient-text">MITHRTI</span>
            <span className="text-foreground">.AI</span>
          </h1>
          <p className={`text-muted-foreground mt-1 ${isElderly ? "text-sm" : "text-xs"}`}>
            {isBlind ? "🎧 Voice Mode Active" : isElderly ? "🫶 Easy Food Ordering" : "✨ AI-Powered Kiosk"}
          </p>
        </div>
        <div className="flex-1 flex justify-end gap-1">
          {isManualMic && (
            <>
              <button
                onClick={() => setUseAI((v) => !v)}
                className={`p-2 rounded-xl transition-all text-xs font-medium ${
                  useAI ? "glass-card border-primary/30 text-primary" : "glass-card text-muted-foreground"
                }`}
                title={useAI ? "AI mode ON" : "AI mode OFF"}
              >
                {useAI ? "🤖" : "📋"}
              </button>
              <button
                onClick={() => {
                  setVoiceEnabled((v) => !v);
                  if (isSpeaking) window.speechSynthesis.cancel();
                }}
                className={`p-2 rounded-xl transition-all ${
                  voiceEnabled ? "glass-card border-primary/30 text-primary" : "glass-card text-muted-foreground"
                }`}
                title={voiceEnabled ? "Mute AI voice" : "Unmute AI voice"}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Chat area */}
      <div
        ref={scrollRef}
        data-tutorial="chat-area"
        className={`flex-1 overflow-y-auto rounded-2xl glass-card p-4 mb-4 ${isElderly ? "space-y-4" : "space-y-3"}`}
      >
        {messages.map((msg, i) => (
          <ChatMessage key={i} role={msg.role} text={msg.text} large={isElderly || isBlind} />
        ))}

        {/* Restaurant Cards */}
        <AnimatePresence>
          {showRestaurants && kioskState === "restaurant_select" && (
            <motion.div
              className="mt-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <p className={`font-semibold text-muted-foreground mb-3 uppercase tracking-wider ${isElderly ? "text-sm" : "text-xs"}`}>
                {isElderly || isBlind ? "👇 Tap a restaurant" : "Nearby Restaurants"}
              </p>
              <div className={`grid gap-3 ${isElderly ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"}`}>
                {NEARBY_RESTAURANTS.map((r, i) => (
                  <motion.button
                    key={r.name}
                    onClick={() => handleRestaurantSelect(r.name)}
                    disabled={processing || isSpeaking}
                    className={`flex items-center gap-4 rounded-xl glass-card hover:border-primary/40 transition-all duration-200 text-left disabled:opacity-50 group ${
                      isElderly || isBlind ? "p-5" : "p-3"
                    }`}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    whileHover={{ x: 4 }}
                  >
                    <span className={isElderly ? "text-4xl" : "text-2xl"}>{r.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold text-foreground group-hover:text-primary transition-colors ${isElderly ? "text-lg" : "text-sm"}`}>
                        {r.name}
                      </p>
                      <p className={`text-muted-foreground ${isElderly ? "text-sm" : "text-xs"}`}>
                        {r.distance} • {r.deliveryTime}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <Star className={`text-accent fill-accent ${isElderly ? "w-4 h-4" : "w-3 h-3"}`} />
                        <span className={`text-muted-foreground ${isElderly ? "text-sm" : "text-xs"}`}>{r.rating}</span>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Payment UI */}
        <AnimatePresence>
          {showPayment && kioskState === "payment" && (
            <motion.div
              className="mt-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className={`rounded-2xl glass-card space-y-4 ${isElderly ? "p-6" : "p-4"}`}>
                <div className="text-center">
                  <p className={`font-semibold text-muted-foreground uppercase tracking-wider ${isElderly ? "text-sm" : "text-xs"}`}>
                    Order Summary
                  </p>
                  <div className={`mt-3 flex items-center justify-between px-2 ${isElderly ? "text-lg" : ""}`}>
                    <span className={`text-foreground ${isElderly ? "text-lg" : "text-sm"}`}>{selectedItem}</span>
                    <span className={`font-bold text-primary ${isElderly ? "text-xl" : "text-sm"}`}>₹{getItemPrice(selectedItem || "")}</span>
                  </div>
                  {selectedRestaurant && (
                    <p className={`text-muted-foreground mt-1 ${isElderly ? "text-sm" : "text-xs"}`}>from {selectedRestaurant}</p>
                  )}
                  <div className="h-px bg-border my-3" />
                  <div className="flex items-center justify-between px-2">
                    <span className={`font-semibold text-foreground ${isElderly ? "text-lg" : "text-sm"}`}>Total</span>
                    <span className={`font-bold gradient-text ${isElderly ? "text-2xl" : "text-lg"}`}>₹{getItemPrice(selectedItem || "")}</span>
                  </div>
                </div>

                {!paymentMethod && !paymentProcessing && (
                  <div className="space-y-3">
                    <p className={`text-muted-foreground text-center ${isElderly ? "text-base" : "text-xs"}`}>
                      {isElderly || isBlind ? "👇 Tap how you want to pay" : "Choose payment method"}
                    </p>
                    <div className={`grid grid-cols-3 ${isElderly ? "gap-3" : "gap-2"}`}>
                      {[
                        { method: "upi", icon: Smartphone, label: "UPI" },
                        { method: "card", icon: CreditCard, label: "Card" },
                        { method: "cash", icon: Banknote, label: "Cash" },
                      ].map(({ method, icon: Icon, label }) => (
                        <motion.button
                          key={method}
                          onClick={() => handlePayment(method)}
                          className={`flex flex-col items-center gap-2 rounded-xl glass-card hover:border-primary/40 transition-all ${isElderly ? "p-5" : "p-3 gap-1.5"}`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <Icon className={`text-primary ${isElderly ? "w-8 h-8" : "w-5 h-5"}`} />
                          <span className={`font-medium text-foreground ${isElderly ? "text-base" : "text-xs"}`}>{label}</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                )}

                {paymentProcessing && (
                  <div className="flex flex-col items-center gap-3 py-6">
                    <div className={`border-2 border-primary border-t-transparent rounded-full animate-spin ${isElderly ? "w-12 h-12" : "w-8 h-8"}`} />
                    <p className={`text-muted-foreground ${isElderly ? "text-lg" : "text-sm"}`}>Processing payment...</p>
                  </div>
                )}

                {paymentMethod && !paymentProcessing && (
                  <motion.div
                    className="flex flex-col items-center gap-3 py-6"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring" }}
                  >
                    <CheckCircle2 className={`text-primary ${isElderly ? "w-14 h-14" : "w-10 h-10"}`} />
                    <p className={`font-semibold text-primary ${isElderly ? "text-xl" : "text-sm"}`}>Payment Successful!</p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Reply Buttons */}
        {!processing && !isSpeaking && (
          <motion.div className="mt-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {kioskState === "greeting" && (
              <div className={`flex flex-wrap ${isElderly ? "gap-3" : "gap-2"}`}>
                {(isElderly || isBlind
                  ? ["🍽️ Order Food", "😋 I'm Hungry"]
                  : ["🍽️ I want to order food", "😋 I'm hungry"]
                ).map((opt) => (
                  <motion.button
                    key={opt}
                    onClick={() => handleQuickReply(opt)}
                    className={`rounded-full glass-card text-primary font-medium hover:border-primary/40 transition-all ${elderlyBtn}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {opt}
                  </motion.button>
                ))}
              </div>
            )}

            {kioskState === "menu" && (
              <div>
                <p className={`font-semibold text-muted-foreground mb-2 uppercase tracking-wider ${isElderly ? "text-sm" : "text-xs"}`}>
                  {isElderly || isBlind ? "👇 Tap what you want" : "Pick an item"}
                </p>
                <div className={`flex flex-wrap ${isElderly ? "gap-3" : "gap-2"}`}>
                  {MENU_ITEMS.map((item) => (
                    <motion.button
                      key={item}
                      onClick={() => handleQuickReply(item)}
                      className={`rounded-xl glass-card font-medium text-foreground hover:border-primary/40 transition-all ${elderlyBtnSmall}`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      {item} <span className="text-primary ml-1">₹{getItemPrice(item)}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {kioskState === "restaurant_choice" && (
              <div className={`flex flex-wrap ${isElderly ? "gap-3" : "gap-2"}`}>
                {(isElderly || isBlind
                  ? ["📍 Nearby", "🏪 Specific"]
                  : ["📍 Nearby restaurants", "🏪 Specific restaurant"]
                ).map((opt) => (
                  <motion.button
                    key={opt}
                    onClick={() => handleQuickReply(opt)}
                    className={`rounded-full glass-card text-primary font-medium hover:border-primary/40 transition-all ${elderlyBtn}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {opt}
                  </motion.button>
                ))}
              </div>
            )}

            {kioskState === "confirm" && (
              <div className={`flex flex-wrap ${isElderly ? "gap-3" : "gap-2"}`}>
                {(isElderly || isBlind
                  ? ["✅ Yes", "❌ No"]
                  : ["✅ Yes, confirm", "❌ No, change order"]
                ).map((opt) => (
                  <motion.button
                    key={opt}
                    onClick={() => handleQuickReply(opt)}
                    className={`rounded-full glass-card text-primary font-medium hover:border-primary/40 transition-all ${elderlyBtn}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {opt}
                  </motion.button>
                ))}
              </div>
            )}

            {kioskState === "done" && !showTracking && (
              <div className={`flex flex-wrap ${isElderly ? "gap-3" : "gap-2"}`}>
                <motion.button
                  onClick={() => handleQuickReply("Order again")}
                  className={`rounded-full glass-card text-primary font-medium hover:border-primary/40 transition-all ${elderlyBtn}`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  🔄 Order Again
                </motion.button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Bottom area */}
      <div className={`flex flex-col items-center gap-3 ${isElderly ? "pb-3" : "pb-4"}`}>
        <div data-tutorial="voice-indicator">
          <VoiceIndicator isListening={isListening} isSpeaking={isSpeaking} />
        </div>
        <p data-tutorial="status-text" className={`text-muted-foreground/70 ${isElderly || isBlind ? "text-sm font-medium" : "text-xs"}`}>
          {statusText}
        </p>

        {/* Hide text input for blind mode — voice only */}
        {!isBlind && (
          <form
            onSubmit={handleTextSubmit}
            data-tutorial="text-input"
            className="flex w-full gap-2"
          >
            <input
              type="text"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder={isElderly ? "Type here..." : "Type your message..."}
              disabled={processing || isSpeaking}
              className={`flex-1 rounded-xl glass-card text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 ${
                isElderly ? "px-5 py-3.5 text-lg" : "px-4 py-2.5 text-sm"
              }`}
            />
            {isManualMic && (
              <motion.button
                type="button"
                onClick={() => {
                  if (isListening) {
                    stopListening();
                  } else if (!processing && !isSpeaking) {
                    startListening();
                  }
                }}
                disabled={processing || isSpeaking}
                className={`rounded-xl px-4 py-2.5 transition-colors disabled:opacity-50 ${
                  isListening
                    ? "bg-secondary text-secondary-foreground"
                    : "glass-card text-primary hover:border-primary/40"
                }`}
                whileTap={{ scale: 0.9 }}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </motion.button>
            )}
            <motion.button
              type="submit"
              disabled={!textInput.trim() || processing || isSpeaking}
              className={`rounded-xl text-primary-foreground transition-colors disabled:opacity-50 ${
                isElderly ? "px-5 py-3.5" : "px-4 py-2.5"
              }`}
              style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}
              whileTap={{ scale: 0.9 }}
            >
              <Send className={isElderly ? "w-6 h-6" : "w-4 h-4"} />
            </motion.button>
          </form>
        )}

        {/* Blind mode: big mic button */}
        {isBlind && (
          <motion.div className="w-full flex justify-center">
            <motion.button
              onClick={() => {
                if (isListening) stopListening();
                else if (!processing && !isSpeaking) startListening();
              }}
              disabled={processing || isSpeaking}
              className={`w-20 h-20 rounded-full flex items-center justify-center text-primary-foreground disabled:opacity-50 ${
                isListening ? "glow-secondary" : "glow-primary"
              }`}
              style={{
                background: isListening
                  ? "linear-gradient(135deg, hsl(350 70% 55%), hsl(280 60% 50%))"
                  : "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))"
              }}
              whileTap={{ scale: 0.9 }}
              animate={isListening ? { scale: [1, 1.1, 1] } : {}}
              transition={isListening ? { duration: 1, repeat: Infinity } : {}}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default KioskChat;
