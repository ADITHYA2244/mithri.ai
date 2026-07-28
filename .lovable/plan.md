

## MITHRTI.AI — Mode Selection + Freshers Guided Tutorial

### Overview
Redesign the Welcome Screen to show 3 user mode cards (Freshers, Elderly, Blind). Users can either click a card or say their choice via voice. Start with **Freshers mode** — which includes an interactive tutorial overlay with step-by-step tooltips, arrows, and animations guiding new users through the kiosk UI.

---

### Changes

#### 1. New: Mode Selection Screen (`src/components/ModeSelection.tsx`)
- Replace the current single "START" button with 3 animated cards:
  - **Freshers** — icon: GraduationCap, description: "New here? We'll guide you step by step"
  - **Elderly** — icon: Heart, description: "Simple & easy experience" (disabled/coming soon)
  - **Blind** — icon: Eye, description: "Full voice-guided experience" (disabled/coming soon)
- Cards have hover scale animations, glow effects matching the kiosk theme
- Voice prompt: AI asks "Who are you? A fresher, elderly, or visually impaired?" and listens for a response
- Clicking a card or saying "fresher" routes to Freshers mode

#### 2. New: Tutorial Overlay (`src/components/FreshersTutorial.tsx`)
- A multi-step interactive overlay that appears on top of the KioskChat UI
- Each step highlights a specific UI element with:
  - A **spotlight** effect (dark overlay with a cutout around the target element)
  - An **arrow** pointing from a tooltip to the highlighted element
  - A **tooltip card** with title + description explaining what it does
  - **"Next" / "Skip" buttons** with smooth transitions
- Steps (4-5):
  1. "This is the chat area" — highlights the message container
  2. "The AI will speak to you" — highlights VoiceIndicator
  3. "You can also type here" — highlights the text input
  4. "Just say what you want to order!" — highlights status text
  5. "Let's begin!" — dismisses overlay, starts the kiosk flow
- Animations: fade-in for tooltips, smooth arrow positioning, pulse on highlighted elements

#### 3. Update: `src/pages/Index.tsx`
- New flow: `welcome → modeSelect → tutorial (if freshers) → chat`
- Track selected mode in state
- Pass mode to KioskChat for potential future behavior changes

#### 4. Update: `src/components/WelcomeScreen.tsx`
- Keep as the initial splash screen with MITHRTI.AI branding
- "GET STARTED" button transitions to Mode Selection (not directly to chat)

#### 5. New CSS additions (`src/index.css`)
- Spotlight/overlay keyframes
- Arrow animation (bounce/pulse pointing animation)
- Tooltip slide-in animation

#### 6. Update: `src/components/KioskChat.tsx`
- Add `data-tutorial-*` attributes to key elements (chat area, voice indicator, text input) so the tutorial overlay can target them
- Accept `mode` prop for future use

---

### Flow
```text
Welcome Screen ("MITHRTI.AI" + GET STARTED)
  → Mode Selection (3 cards + voice prompt)
  → [Freshers selected]
  → Tutorial Overlay (5 steps with arrows + spotlights)
  → KioskChat (normal voice flow begins)
```

### Tech notes
- Tutorial uses React Portal + `getBoundingClientRect()` to position spotlights around target elements via `data-tutorial-*` attributes
- CSS animations for arrow bounce, spotlight pulse, and tooltip fade
- Elderly and Blind cards shown as "Coming Soon" with reduced opacity

