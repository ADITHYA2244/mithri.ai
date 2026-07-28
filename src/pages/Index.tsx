import { useState } from "react";
import LandingPage from "@/components/LandingPage";
import ModeSelection from "@/components/ModeSelection";
import FoodApp from "@/components/FoodApp";
import FreshersTutorial from "@/components/FreshersTutorial";

type Screen = "landing" | "modeSelect" | "app";
type Mode = "freshers" | "elderly" | "blind";

const Index = () => {
  const [screen, setScreen] = useState<Screen>("landing");
  const [mode, setMode] = useState<Mode>("freshers");
  const [showTutorial, setShowTutorial] = useState(false);

  if (screen === "landing") {
    return <LandingPage onGetStarted={() => setScreen("modeSelect")} />;
  }

  if (screen === "modeSelect") {
    return (
      <ModeSelection
        onBack={() => setScreen("landing")}
        onSelect={(m) => {
          setMode(m);
          setScreen("app");
          if (m === "freshers") setShowTutorial(true);
        }}
      />
    );
  }

  return (
    <>
      <FoodApp mode={mode} onBack={() => setScreen("modeSelect")} />
      {showTutorial && (
        <FreshersTutorial onComplete={() => setShowTutorial(false)} />
      )}
    </>
  );
};

export default Index;
