import { motion } from "framer-motion";
import { Mic, Eye, Heart, ArrowRight, Utensils, Zap, Shield } from "lucide-react";

interface LandingPageProps {
  onGetStarted: () => void;
}

const features = [
  {
    icon: Mic,
    title: "Voice First",
    description: "Order food using just your voice. No typing needed.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Eye,
    title: "Blind Accessible",
    description: "Complete voice navigation for visually impaired users.",
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
  {
    icon: Heart,
    title: "Elderly Friendly",
    description: "Large text, simple interface, gentle AI assistance.",
    color: "text-accent",
    bg: "bg-accent/10",
  },
  {
    icon: Zap,
    title: "AI Powered",
    description: "Smart AI understands what you want naturally.",
    color: "text-primary",
    bg: "bg-primary/10",
  },
  {
    icon: Utensils,
    title: "Rich Menu",
    description: "Browse from multiple restaurants nearby.",
    color: "text-secondary",
    bg: "bg-secondary/10",
  },
  {
    icon: Shield,
    title: "Secure Payment",
    description: "UPI, Card, or Cash — pay your way.",
    color: "text-accent",
    bg: "bg-accent/10",
  },
];

const foodEmojis = ["🍕", "🍔", "🍛", "🥘", "🍜", "🌮", "🍱", "🥗"];

const LandingPage = ({ onGetStarted }: LandingPageProps) => {
  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 overflow-hidden">
        {/* Floating food emojis */}
        {foodEmojis.map((emoji, i) => (
          <motion.div
            key={i}
            className="absolute text-4xl md:text-5xl opacity-20 pointer-events-none select-none"
            style={{
              left: `${10 + (i * 12) % 80}%`,
              top: `${15 + (i * 17) % 60}%`,
            }}
            animate={{ y: [-10, 10, -10], rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3 + i * 0.5, repeat: Infinity, ease: "easeInOut" }}
          >
            {emoji}
          </motion.div>
        ))}

        {/* Gradient orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full bg-secondary/10 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-accent/5 blur-[100px] pointer-events-none" />

        <motion.div
          className="text-center z-10 max-w-3xl"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm text-muted-foreground">Inclusive Food Ordering</span>
          </motion.div>

          <h1 className="text-5xl md:text-8xl font-display font-bold tracking-tight mb-6">
            <span className="gradient-text">MITHRTI</span>
            <span className="text-foreground">.AI</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground font-light leading-relaxed mb-4">
            The voice-powered food kiosk that{" "}
            <span className="text-primary font-medium">everyone</span> can use
          </p>
          <p className="text-base text-muted-foreground/60 mb-10 max-w-xl mx-auto">
            Designed for freshers, elderly, and visually impaired users.
            Just speak — we handle the rest.
          </p>

          <motion.button
            onClick={onGetStarted}
            className="group relative inline-flex items-center gap-3 px-10 py-5 text-lg font-display font-bold rounded-2xl text-primary-foreground overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95 glow-primary"
            style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="relative z-10">Order with Voice</span>
            <ArrowRight className="w-5 h-5 relative z-10 transition-transform group-hover:translate-x-1" />
          </motion.button>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-xs text-muted-foreground/40">Scroll to learn more</span>
          <div className="w-5 h-8 rounded-full border-2 border-muted-foreground/20 flex items-start justify-center p-1">
            <motion.div
              className="w-1.5 h-1.5 rounded-full bg-primary"
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-5xl font-display font-bold mb-4">
              Built for <span className="gradient-text">Everyone</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Whether you're a tech-savvy student or need accessible assistance, MITHRTI.AI adapts to you.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                className="glass-card rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 group"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <div className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-display font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <motion.div
          className="max-w-3xl mx-auto text-center glass-card rounded-3xl p-12 relative overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className="absolute inset-0 opacity-10" style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }} />
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4 relative z-10">
            Ready to order?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 relative z-10">
            Just tap the button and start talking. It's that simple.
          </p>
          <motion.button
            onClick={onGetStarted}
            className="relative z-10 inline-flex items-center gap-3 px-8 py-4 text-lg font-display font-bold rounded-2xl text-primary-foreground glow-primary"
            style={{ background: "linear-gradient(135deg, hsl(24 95% 55%), hsl(350 70% 55%))" }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Mic className="w-5 h-5" />
            Start Ordering
          </motion.button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border/50">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-sm text-muted-foreground/50">
            MITHRTI.AI — Voice is processed in real-time and not stored.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
