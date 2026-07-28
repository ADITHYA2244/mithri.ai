import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronRight, X, ArrowDown } from "lucide-react";

interface TutorialStep {
  target: string; // data-tutorial attribute value
  title: string;
  description: string;
}

const STEPS: TutorialStep[] = [
  {
    target: "chat-area",
    title: "💬 Chat Area",
    description: "This is where you'll see the conversation. The AI will talk to you here and show your orders.",
  },
  {
    target: "voice-indicator",
    title: "🎙️ Voice Indicator",
    description: "This shows when the AI is speaking or listening to you. Just talk naturally!",
  },
  {
    target: "text-input",
    title: "⌨️ Text Input",
    description: "Prefer typing? You can also type your message here and hit send.",
  },
  {
    target: "status-text",
    title: "📡 Status",
    description: "This tells you what's happening — listening, speaking, or processing your request.",
  },
];

interface Props {
  onComplete: () => void;
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

const FreshersTutorial = ({ onComplete }: Props) => {
  const [step, setStep] = useState(0);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [visible, setVisible] = useState(false);
  const animRef = useRef<number>();

  const updateRect = useCallback(() => {
    const current = STEPS[step];
    if (!current) return;
    const el = document.querySelector(`[data-tutorial="${current.target}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      setTargetRect({ top: r.top, left: r.left, width: r.width, height: r.height });
    }
  }, [step]);

  useEffect(() => {
    setVisible(false);
    updateRect();
    const t = setTimeout(() => setVisible(true), 50);
    
    const onResize = () => updateRect();
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", onResize);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [step, updateRect]);

  const next = () => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
    } else {
      onComplete();
    }
  };

  const current = STEPS[step];
  if (!current) return null;

  const pad = 8;
  const spotlightStyle = targetRect
    ? {
        top: targetRect.top - pad,
        left: targetRect.left - pad,
        width: targetRect.width + pad * 2,
        height: targetRect.height + pad * 2,
      }
    : null;

  // Position tooltip below or above spotlight
  const tooltipTop = spotlightStyle
    ? spotlightStyle.top + spotlightStyle.height + 16
    : 200;
  const tooltipLeft = spotlightStyle
    ? Math.max(16, Math.min(spotlightStyle.left, window.innerWidth - 340))
    : 100;

  // If tooltip would go off-screen bottom, put it above
  const goAbove = tooltipTop + 180 > window.innerHeight;
  const finalTop = goAbove && spotlightStyle
    ? spotlightStyle.top - 200
    : tooltipTop;

  return createPortal(
    <div className="fixed inset-0 z-[9999]">
      {/* Dark overlay with spotlight cutout */}
      <div className="absolute inset-0 tutorial-overlay" />
      
      {spotlightStyle && (
        <div
          className="absolute rounded-xl border-2 border-primary/60 tutorial-spotlight"
          style={spotlightStyle}
        />
      )}

      {/* Arrow pointing to target */}
      {spotlightStyle && !goAbove && (
        <div
          className="absolute tutorial-arrow"
          style={{
            top: spotlightStyle.top + spotlightStyle.height + 2,
            left: spotlightStyle.left + spotlightStyle.width / 2 - 12,
          }}
        >
          <ArrowDown className="w-6 h-6 text-primary rotate-180" />
        </div>
      )}

      {/* Tooltip card */}
      <div
        className={`absolute w-[320px] transition-all duration-300 ${
          visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
        }`}
        style={{ top: finalTop, left: tooltipLeft }}
      >
        <div className="bg-card border border-primary/30 rounded-xl p-5 shadow-[0_0_30px_hsl(var(--kiosk-glow)/0.2)]">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-lg font-display font-bold text-primary">
              {current.title}
            </h3>
            <span className="text-xs text-muted-foreground mt-1">
              {step + 1}/{STEPS.length}
            </span>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            {current.description}
          </p>
          <div className="flex items-center justify-between">
            <button
              onClick={onComplete}
              className="text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
            >
              Skip tutorial
            </button>
            <button
              onClick={next}
              className="flex items-center gap-1 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/80 transition-colors"
            >
              {step < STEPS.length - 1 ? (
                <>Next <ChevronRight className="w-4 h-4" /></>
              ) : (
                "Let's Begin! 🚀"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default FreshersTutorial;
