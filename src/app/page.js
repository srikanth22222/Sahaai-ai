"use client";
import React, { useState, useEffect } from "react";
import ChatCompanion from "@/components/ChatCompanion";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { TRANSLATIONS, TRIGGERS } from "@/constants/translations";

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [started, setStarted] = useState(false);
  const [interactionMode, setInteractionMode] = useState(null); // chat | speak
  const [language, setLanguage] = useState("english"); // English default
  const [acknowledgedSecurity, setAcknowledgedSecurity] = useState(false);
  const [injectedMessage, setInjectedMessage] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(true); // Dark mode default
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const [userName, setUserName] = useState("");
  const [hasEnteredName, setHasEnteredName] = useState(false);
  const [nameError, setNameError] = useState("");

  useEffect(() => {
    setMounted(true);
    // Load local storage preferences
    try {
      const storedTheme = window.localStorage.getItem("sahaay_theme");
      if (storedTheme === "light") {
        setIsDarkMode(false);
      }
      const storedLang = window.localStorage.getItem("sahaay_lang");
      if (storedLang === "telugu") {
        setLanguage("telugu");
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Sync dark class on document html tag for Tailwind dark selector compatibility
  useEffect(() => {
    if (mounted) {
      if (isDarkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [isDarkMode, mounted]);

  // Auto-transition Landing Page after 3 seconds
  useEffect(() => {
    if (mounted && !started) {
      const timer = setTimeout(() => {
        setStarted(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [mounted, started]);

  // Handle toggling theme
  const toggleTheme = () => {
    const nextTheme = !isDarkMode;
    setIsDarkMode(nextTheme);
    try {
      window.localStorage.setItem("sahaay_theme", nextTheme ? "dark" : "light");
    } catch (e) {
      console.error(e);
    }
  };

  // Handle toggling language globally from header
  const toggleLanguage = () => {
    const nextLang = language === "english" ? "telugu" : "english";
    setLanguage(nextLang);
    try {
      window.localStorage.setItem("sahaay_lang", nextLang);
    } catch (e) {
      console.error(e);
    }
  };

  // Handle WhatsApp Emergency Alert from header
  const handleHeaderWhatsappAlert = () => {
    try {
      const stored = window.localStorage.getItem("sahaay_guardian");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.name && parsed.phone) {
          setInjectedMessage({
            sendTwilioDirect: true,
            guardian: parsed,
            timestamp: Date.now()
          });
          return;
        }
      }
    } catch (e) {
      console.error(e);
    }
    // Open Supporter Alert modal if no guardian is saved yet
    setInjectedMessage({
      openModal: true,
      timestamp: Date.now()
    });
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white"></div>
      </div>
    );
  }

  const isTelugu = language === "telugu";
  const langKey = isTelugu ? "telugu" : "english";
  const t = TRANSLATIONS[langKey];
  const triggerCategories = TRIGGERS[langKey];

  const handleNameSubmit = (e) => {
    if (e) e.preventDefault();
    if (!userName.trim()) {
      setNameError(t.nameRequired);
      return;
    }
    setNameError("");
    setHasEnteredName(true);
  };

  const renderWizardContent = () => {
    // Step 0: Welcome Landing Screen (Wave animation - transitions automatically)
    if (!started) {
      const waveText = t.brandName.split("");
      return (
        <div className="max-w-md w-full bg-transparent border border-black/20 dark:border-white/20 rounded-2xl sm:rounded-3xl p-8 text-center space-y-6 shadow-2xl animate-fadeIn select-none">
          {/* Wave Animation Title */}
          <div className="flex justify-center space-x-1.5 py-4">
            {waveText.map((char, idx) => (
              <span
                key={idx}
                className="text-4xl sm:text-5xl font-black text-black dark:text-white inline-block animate-wave"
                style={{ animationDelay: `${idx * 0.1}s` }}
              >
                {char === " " ? "\u00A0" : char}
              </span>
            ))}
          </div>

          <blockquote className="text-sm text-black/60 dark:text-gray-300 italic border-l-2 border-black/30 dark:border-white/40 pl-3 py-1">
            &quot;{t.quote}&quot;
          </blockquote>
          
          <p className="text-xs text-black/70 dark:text-gray-400 leading-relaxed">
            {t.subtitle}
          </p>

          <div className="flex flex-col items-center space-y-2 pt-4">
            <div className="w-12 h-1 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-black dark:bg-white rounded-full animate-loader"></div>
            </div>
            <span className="text-[10px] text-black/60 dark:text-white/60 animate-pulse uppercase tracking-widest font-bold">
              {t.connecting}
            </span>
          </div>
        </div>
      );
    }

    // Step 1: User Name Input Step (Before Chat or Speak mode selection)
    if (!hasEnteredName) {
      return (
        <form onSubmit={handleNameSubmit} className="max-w-md w-full bg-transparent border border-black/20 dark:border-white/20 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center space-y-5 shadow-2xl animate-fadeIn">
          <div className="text-4xl">👋</div>
          <h2 className="text-lg font-black text-black dark:text-white select-none">
            {t.nameQuestion}
          </h2>
          <p className="text-xs text-black/60 dark:text-gray-300 leading-relaxed select-none">
            {t.nameSubtitle}
          </p>
          <Input
            placeholder={t.namePlaceholder}
            value={userName}
            onChange={(e) => {
              setUserName(e.target.value);
              if (nameError) setNameError("");
            }}
          />
          {nameError && (
            <p className="text-xs font-bold text-rose-500 select-none">{nameError}</p>
          )}
          <Button
            type="submit"
            className="w-full py-3.5 text-xs font-black"
          >
            {t.continueButton} ➔
          </Button>
        </form>
      );
    }

    // Step 2: Mode Selection (Direct question, simplified labels)
    if (!interactionMode) {
      return (
        <div className="max-w-md w-full bg-transparent border border-black/20 dark:border-white/20 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl animate-fadeIn">
          <h2 className="text-lg font-black text-black dark:text-white select-none">
            {t.modeQuestion}
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <Button
              onClick={() => setInteractionMode("chat")}
              variant="primary"
              className="py-4 rounded-2xl flex flex-col items-center justify-center gap-1.5"
            >
              <span className="text-xl">💬</span>
              <span>{t.modeChat}</span>
            </Button>
            <Button
              onClick={() => setInteractionMode("speak")}
              variant="secondary"
              className="py-4 rounded-2xl flex flex-col items-center justify-center gap-1.5"
            >
              <span className="text-xl">🎙️</span>
              <span>{t.modeSpeak}</span>
            </Button>
          </div>
        </div>
      );
    }

    // Step 2: Security consent (Language selection card bypassed as requested)
    if (!acknowledgedSecurity) {
      return (
        <div className="max-w-md w-full bg-transparent border border-black/20 dark:border-white/20 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl animate-fadeIn">
          <div className="text-4xl">🛡️</div>
          <h3 className="text-lg font-black text-black dark:text-white select-none">{t.consentTitle}</h3>
          <p className="text-sm text-black/60 dark:text-gray-300 leading-relaxed select-none">
            {t.consentText}
          </p>
          <Button
            onClick={() => setAcknowledgedSecurity(true)}
            className="w-full py-3.5"
          >
            {t.consentButton}
          </Button>
        </div>
      );
    }

    // Default: Return Split Pane Layout (Chat and specialized demographics selection)
    return (
      <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch animate-fadeIn text-left">
        {/* Left Side: Demographic Categories & Trigger selection */}
        <div className="col-span-12 md:col-span-5 bg-transparent border border-black/20 dark:border-white/20 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="border-b border-black/10 dark:border-white/10 pb-2">
              <h3 className="text-xs font-black text-black dark:text-white uppercase tracking-wider select-none">
                💡 Stress & Trigger check-ins
              </h3>
              <p className="text-[10px] text-black/40 dark:text-gray-400 mt-1 select-none">
                Select a category below to instantly inject coping prompts into the companion.
              </p>
            </div>

            {/* Scrollable triggers grid */}
            <div className="space-y-4 max-h-[380px] overflow-y-auto pr-1">
              {triggerCategories.map((cat, catIdx) => (
                <div key={catIdx} className="space-y-1.5">
                  <span className="text-[10px] uppercase font-extrabold text-black/40 dark:text-gray-400 block select-none">
                    {cat.category}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {cat.items.map((item, itemIdx) => (
                      <button
                        key={itemIdx}
                        onClick={() => setInjectedMessage({
                          text: item.text,
                          timestamp: Date.now()
                        })}
                        className="p-2.5 text-center bg-transparent hover:bg-black/5 dark:hover:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-xs font-extrabold text-black dark:text-gray-200 hover:text-black dark:hover:text-white transition-all active:scale-[0.98] leading-normal select-none"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-black/10 dark:border-white/10 select-none">
            <div className="bg-black/5 dark:bg-white/5 p-2.5 rounded-xl border border-black/10 dark:border-white/10">
              <span className="text-[10px] text-black dark:text-white font-extrabold block">💡 Pro-Tip</span>
              <p className="text-[9px] text-black/60 dark:text-gray-300 leading-normal mt-0.5">
                Addressing early physiological or environmental stress prevents cognitive overloading, reducing substance relapse risks.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Chat Companion */}
        <div className="col-span-12 md:col-span-7 flex flex-col">
          <ChatCompanion
            key={`${language}-${interactionMode}-${userName}`}
            profile={{
              userName: userName,
              language: language,
              mode: interactionMode,
              triggers: "Recovery Check-in",
              copingActivities: "Mindfulness",
              supporterName: "Trusted Contact",
              supporterPhone: "9876543210"
            }}
            injectedMessage={injectedMessage}
            onBack={() => {
              setInteractionMode(null);
              setLanguage("english");
              setAcknowledgedSecurity(false);
              setHasEnteredName(false);
              setUserName("");
              setStarted(false);
              setInjectedMessage(null);
            }}
          />
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? "dark bg-black text-white" : "bg-white text-black"} flex flex-col font-sans transition-colors duration-300`}>
      {/* Header bar */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-black/85 backdrop-blur-md border-b border-black/10 dark:border-white/10 py-4 px-6 flex flex-col gap-2 items-center text-black dark:text-white transition-colors duration-300">
        <div className="flex w-full justify-between items-center gap-4">
          {/* Left Brand */}
          <div className="flex items-center gap-2 select-none">
            <span className="text-xl">🌱</span>
            <h1 className="text-base sm:text-lg font-black tracking-tight">
              {t.brandName}
            </h1>
          </div>

          {/* Middle Quote */}
          <span className="hidden md:inline-block text-xs font-extrabold italic text-center max-w-sm select-none text-black/75 dark:text-white/75">
            "{t.quote}"
          </span>

          {/* Controls Segment */}
          <div className="flex items-center gap-2 select-none">
            {/* Language Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowLangDropdown(!showLangDropdown);
                  setShowThemeDropdown(false);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-black/20 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/5 text-[10px] font-black transition-all focus:outline-none flex items-center gap-1 text-black dark:text-white"
                aria-label="Language options"
              >
                🌐 {language === "english" ? "English" : "తెలుగు"} <span className="text-[8px]">▼</span>
              </button>
              {showLangDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowLangDropdown(false)} />
                  <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-[#111111] border border-black/10 dark:border-white/10 rounded-xl shadow-2xl z-50 p-2 space-y-1 animate-fadeIn text-xs">
                    <button
                      onClick={() => {
                        setLanguage("english");
                        setShowLangDropdown(false);
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 font-extrabold flex justify-between items-center ${
                        language === "english" ? "text-black dark:text-white bg-black/5 dark:bg-white/5" : "text-black/60 dark:text-gray-400"
                      }`}
                    >
                      <span>English</span>
                      {language === "english" && <span>✓</span>}
                    </button>
                    <button
                      onClick={() => {
                        setLanguage("telugu");
                        setShowLangDropdown(false);
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 font-extrabold flex justify-between items-center ${
                        language === "telugu" ? "text-black dark:text-white bg-black/5 dark:bg-white/5" : "text-black/60 dark:text-gray-400"
                      }`}
                    >
                      <span>తెలుగు</span>
                      {language === "telugu" && <span>✓</span>}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Theme Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowThemeDropdown(!showThemeDropdown);
                  setShowLangDropdown(false);
                }}
                className="px-2.5 py-1.5 rounded-lg border border-black/20 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/5 text-[10px] font-black transition-all focus:outline-none flex items-center gap-1 text-black dark:text-white"
                aria-label="Theme options"
              >
                {isDarkMode ? "🌙" : "☀️"} {isDarkMode ? "Dark" : "Light"} <span className="text-[8px]">▼</span>
              </button>
              {showThemeDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowThemeDropdown(false)} />
                  <div className="absolute right-0 mt-2 w-32 bg-white dark:bg-[#111111] border border-black/10 dark:border-white/10 rounded-xl shadow-2xl z-50 p-2 space-y-1 animate-fadeIn text-xs">
                    <button
                      onClick={() => {
                        setIsDarkMode(false);
                        setShowThemeDropdown(false);
                        try { window.localStorage.setItem("sahaay_theme", "light"); } catch (e) {}
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 font-extrabold flex justify-between items-center ${
                        !isDarkMode ? "text-black dark:text-white bg-black/5 dark:bg-white/5" : "text-black/60 dark:text-gray-400"
                      }`}
                    >
                      <span>☀️ Light</span>
                      {!isDarkMode && <span>✓</span>}
                    </button>
                    <button
                      onClick={() => {
                        setIsDarkMode(true);
                        setShowThemeDropdown(false);
                        try { window.localStorage.setItem("sahaay_theme", "dark"); } catch (e) {}
                      }}
                      className={`w-full text-left px-2 py-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 font-extrabold flex justify-between items-center ${
                        isDarkMode ? "text-black dark:text-white bg-black/5 dark:bg-white/5" : "text-black/60 dark:text-gray-400"
                      }`}
                    >
                      <span>🌙 Dark</span>
                      {isDarkMode && <span>✓</span>}
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Right WhatsApp Emergency Alert */}
            <button
              onClick={handleHeaderWhatsappAlert}
              className="px-3.5 py-1.5 bg-black dark:bg-white text-white dark:text-black hover:opacity-85 rounded-xl text-[10px] font-black tracking-tight border border-black dark:border-white transition-all shadow-md active:scale-95 cursor-pointer"
              aria-label="Send WhatsApp emergency alert"
            >
              {t.emergencyButton}
            </button>
          </div>
        </div>
        
        {/* Mobile Quote & Sub-header Note */}
        <div className="flex flex-col items-center w-full mt-1 select-none">
          <span className="md:hidden text-[10px] font-bold italic text-center mb-1">
            &quot;{t.quote}&quot;
          </span>
          <div className="text-[10px] uppercase tracking-widest font-extrabold animate-pulse">
            🛡️ 100% Secret & Secure
          </div>
        </div>
      </header>

      {/* Moving Marquee Banner */}
      <div className="w-full overflow-hidden bg-black text-white dark:bg-white dark:text-black border-b border-black/15 dark:border-white/15 py-1 flex items-center select-none font-semibold text-[8px] sm:text-[9.5px] tracking-wide">
        <div className="animate-marquee whitespace-nowrap flex gap-12">
          <span>{t.movingBannerText}</span>
          <span>{t.movingBannerText}</span>
        </div>
      </div>

      {/* Main Content Body */}
      <main className="flex-grow flex items-center justify-center p-4">
        <div className={`w-full flex justify-center transition-all duration-500 ${acknowledgedSecurity ? "max-w-6xl" : "max-w-lg"}`}>
          {renderWizardContent()}
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-black/10 dark:border-white/10 text-center text-[10px] text-gray-500 bg-black/[0.02] dark:bg-white/[0.02] select-none">
        <p>© {new Date().getFullYear()} Sahaay AI. Anonymous recovery companion. Not a substitute for professional medical care.</p>
      </footer>
    </div>
  );
}
