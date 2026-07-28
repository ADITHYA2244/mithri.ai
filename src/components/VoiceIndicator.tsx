import { motion } from "framer-motion";

interface VoiceIndicatorProps {
  isListening: boolean;
  isSpeaking: boolean;
}

const VoiceIndicator = ({ isListening, isSpeaking }: VoiceIndicatorProps) => {
  const active = isListening || isSpeaking;
  const label = isListening ? "Listening..." : isSpeaking ? "Speaking..." : "";

  if (!active) return null;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-end gap-1.5 h-8">
        {[0, 1, 2, 3, 4].map((i) => (
          <motion.div
            key={i}
            className="w-1.5 rounded-full"
            style={{
              backgroundColor: isListening
                ? "hsl(var(--primary))"
                : "hsl(var(--secondary))",
            }}
            animate={{
              height: ["8px", "28px", "8px"],
            }}
            transition={{
              duration: 0.8,
              delay: i * 0.15,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
      <motion.span
        className="text-xs text-muted-foreground"
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        {label}
      </motion.span>
    </div>
  );
};

export default VoiceIndicator;
