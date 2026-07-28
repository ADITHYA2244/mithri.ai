import { useEffect } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Heart, Eye, ArrowLeft } from "lucide-react";
import { useVoice } from "@/hooks/useVoice";

interface ModeSelectionProps {
  onSelect: (mode: "freshers" | "elderly" | "blind") => void;
  onBack?: () => void;
}

const modes = [
  {
    id: "freshers" as const,
    label: "Freshers",
    icon: GraduationCap,
    description: "New here? Step-by-step guidance",
    emoji: "🎓",
    gradient: "from-primary to-secondary",
    glowClass: "glow-primary",
  },
  {
    id: "elderly" as const,
    label: "Elderly",
    icon: Heart,
    description: "Simple & easy, large buttons",
    emoji: "🫶",
    gradient: "from-secondary to-primary",
    glowClass: "glow-secondary",
  },
  {
    id: "blind" as const,
    label: "Visually Impaired",
    icon: Eye,
    description: "Full voice-guided experience",
    emoji: "🎧",
    gradient: "from-accent to-primary",
    glowClass: "glow-accent",
  },
];

const ModeSelection = ({ onSelect, onBack }: ModeSelectionProps) => {
  const { transcript, startListening, speak, isSpeaking, isListening } = useVoice();

  useEffect(() => {
    speak("Who are you? A fresher, elderly, or visually impaired? You can also tap a card.").then(() => {
      setTimeout(() => startListening(), 600);
    });
  }, []);

  useEffect(() => {
    if (!transcript || isListening) return;
    const t = transcript.toLowerCase();
    if (t.includes("fresh") || t.includes("new") || t.includes("first")) {
      onSelect("freshers");
    } else if (t.includes("elder") || t.includes("old") || t.includes("senior")) {
      onSelect("elderly");
    } else if (t.includes("blind") || t.includes("visual") || t.includes("impair")) {
      onSelect("blind");
    } else {
      speak("I didn't catch that. Please say fresher, elderly, or visually impaired.").then(() => {
        setTimeout(() => startListening(), 600);
      });
    }
  }, [transcript, isListening]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-10 px-4 relative">
      {/* Background orbs */}
      <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-primary/8 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-secondary/8 blur-[100px] pointer-events-none" />

      {onBack && (
        <motion.button
          onClick={onBack}
          className="absolute top-6 left-6 p-3 rounded-xl glass-card text-muted-foreground hover:text-foreground transition-colors"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>
      )}

      <motion.div
        className="text-center space-y-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl md:text-6xl font-display font-bold tracking-tight">
          <span className="gradient-text">MITHRTI</span>
          <span className="text-foreground">.AI</span>
        </h1>
        <p className="text-lg text-muted-foreground font-light">
          Choose your experience
        </p>
        {(isSpeaking || isListening) && (
          <motion.p
            className="text-sm text-primary/70"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {isSpeaking ? "🔊 Speaking..." : "🎤 Listening... say your choice"}
          </motion.p>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        {modes.map((mode, i) => (
          <motion.button
            key={mode.id}
            onClick={() => onSelect(mode.id)}
            className="group relative flex flex-col items-center gap-5 p-8 rounded-2xl glass-card hover:border-primary/40 transition-all duration-300 cursor-pointer overflow-hidden"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            whileHover={{ y: -6, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
          >
            {/* Hover gradient overlay */}
            <div className={`absolute inset-0 bg-gradient-to-br ${mode.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

            <span className="text-5xl">{mode.emoji}</span>
            <div className="text-center space-y-2 relative z-10">
              <h2 className="text-xl font-display font-bold text-foreground group-hover:text-primary transition-colors">
                {mode.label}
              </h2>
              <p className="text-sm text-muted-foreground">{mode.description}</p>
            </div>
          </motion.button>
        ))}
      </div>

      <motion.p
        className="text-sm text-muted-foreground/50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        🎤 Or just say who you are — we're listening!
      </motion.p>
    </div>
  );
};

export default ModeSelection;
