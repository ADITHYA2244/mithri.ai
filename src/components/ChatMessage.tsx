import { motion } from "framer-motion";

interface ChatMessageProps {
  role: "user" | "system";
  text: string;
  large?: boolean;
}

const ChatMessage = ({ role, text, large = false }: ChatMessageProps) => {
  const isUser = role === "user";

  return (
    <motion.div
      className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}
      initial={{ opacity: 0, y: 8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div
        className={`max-w-[80%] rounded-2xl ${
          large ? "px-5 py-4 text-lg md:text-xl" : "px-4 py-3 text-sm md:text-base"
        } ${
          isUser
            ? "bg-gradient-to-r from-primary to-secondary text-primary-foreground rounded-br-md"
            : "glass-card text-foreground rounded-bl-md"
        }`}
      >
        {text}
      </div>
    </motion.div>
  );
};

export default ChatMessage;
