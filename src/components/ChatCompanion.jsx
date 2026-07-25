"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Button from "./ui/Button";
import Input from "./ui/Input";
import AlertModal from "./AlertModal";
import { TRANSLATIONS } from "../constants/translations";

export default function ChatCompanion({ profile, onBack, injectedMessage }) {
  // Local states for language and mode, so they can alternate dynamically without resetting chat
  const [lang, setLang] = useState(profile.language || "english");
  const [mode, setMode] = useState(profile.mode || "chat");
  
  const isTelugu = lang === "telugu";
  const langKey = isTelugu ? "telugu" : "english";
  const t = TRANSLATIONS[langKey];

  const userName = profile?.userName ? profile.userName : "";
  const welcomeGreeting = isTelugu
    ? `నమస్తే ${userName ? userName + " గారికి" : ""}, నేను మీ రికవరీ సహాయకుడిని. ఈ క్షణంలో మీరు ఎలా ఉన్నారు?`
    : `Hi ${userName ? userName : "there"}, I am your recovery companion. How are you feeling in this moment?`;

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: t.disclaimer, // Uses localized starting greeting
    },
    {
      sender: "ai",
      text: welcomeGreeting,
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [savedSessions, setSavedSessions] = useState([]);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

  // States for speech synthesis play/pause control
  const [speechState, setSpeechState] = useState("stopped"); // stopped | speaking | paused
  const [activeSpeechIdx, setActiveSpeechIdx] = useState(null);

  // Dynamic suggestions based on active language dictionary
  const suggestions = t.suggestions;

  // Load history from localStorage
  const loadHistoryFromStorage = useCallback(() => {
    try {
      const raw = window.localStorage.getItem("sahaay_chat_history");
      if (raw) {
        setSavedSessions(JSON.parse(raw));
      } else {
        setSavedSessions([]);
      }
    } catch (e) {
      console.error("Failed to load chat history", e);
    }
  }, []);

  // Text-to-Speech playback (Voice Out)
  const speakText = useCallback((text, idx = null) => {
    if (!window.speechSynthesis) {
      setError(t.micDenied);
      return;
    }
    
    try {
      window.speechSynthesis.cancel();
      const cleanText = text.replace(/[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF]/g, "");

      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = isTelugu ? "te-IN" : "en-US";
      
      utterance.onstart = () => {
        setSpeechState("speaking");
        if (idx !== null) {
          setActiveSpeechIdx(idx);
        }
        setError("");
      };
      
      utterance.onend = () => {
        setSpeechState("stopped");
        setActiveSpeechIdx(null);
      };
      
      utterance.onerror = (e) => {
        console.warn("Speech Synthesis Error:", e);
        setSpeechState("stopped");
        setActiveSpeechIdx(null);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.error("Speech Synthesis Exception:", err);
      setError("Failed to initialize system speaker.");
      setSpeechState("stopped");
      setActiveSpeechIdx(null);
    }
  }, [isTelugu, t.micDenied]);

  const handlePauseSpeech = useCallback(() => {
    if (window.speechSynthesis && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setSpeechState("paused");
    }
  }, []);

  const handleResumeSpeech = useCallback(() => {
    if (window.speechSynthesis && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setSpeechState("speaking");
    }
  }, []);

  const handleStopSpeech = useCallback(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeechState("stopped");
      setActiveSpeechIdx(null);
    }
  }, []);

  const handleSendMessage = useCallback(async (textToSend) => {
    if (!textToSend.trim()) return;

    const userMessage = { sender: "user", text: textToSend };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setLoading(true);
    setError("");

    try {
      const history = messages
        .slice(-6)
        .map((m) => `${m.sender === "user" ? "User" : "Companion"}: ${m.text}`)
        .join("\n");

      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chatCompanion",
          payload: {
            text: textToSend,
            history: history,
            triggers: profile.triggers,
            copingActivities: profile.copingActivities,
            supporterName: profile.supporterName,
            language: lang,
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to receive companion reply.");
      const data = await response.json();

      const aiText = data.reply;
      setMessages((prev) => [...prev, { sender: "ai", text: aiText }]);
      speakText(aiText, messages.length + 1); // Bind speech feedback controls to this reply bubble index
    } catch (err) {
      console.error(err);
      const fallbackErrorMsg = t.fallbackError;
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: fallbackErrorMsg },
      ]);
      speakText(fallbackErrorMsg, messages.length + 1);
    } finally {
      setLoading(false);
    }
  }, [messages, profile, lang, speakText, t.fallbackError]);

  // Direct Twilio WhatsApp Send helper
  const triggerDirectTwilioSend = useCallback(async (targetGuardian) => {
    try {
      setError("🚀 Dispatching WhatsApp alert via Twilio...");
      const chatContext = messages
        .slice(-8)
        .map((m) => `${m.sender === "user" ? "User Distress" : "Companion Guidance"}: ${m.text}`)
        .join("\n");

      let reportText = `🚨 Sahaay AI Emergency Alert for ${targetGuardian.name}:\nUser requires support. Active check-in logged.`;
      try {
        const curateRes = await fetch("/api/gemini", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "curateReport",
            payload: {
              transcript: chatContext || "User triggered emergency check-in.",
              supporterName: targetGuardian.name,
            },
          }),
        });
        if (curateRes.ok) {
          const data = await curateRes.json();
          if (data.formattedText) reportText = data.formattedText;
        }
      } catch (e) {
        console.warn("Curation fallback used", e);
      }

      const twilioRes = await fetch("/api/twilio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: targetGuardian.phone,
          message: reportText,
        }),
      });

      if (twilioRes.ok) {
        setError(`✅ WhatsApp message sent via Twilio to ${targetGuardian.name} (${targetGuardian.phone})!`);
        setTimeout(() => setError(""), 5000);
      } else {
        setError(`📢 Opening WhatsApp redirect...`);
        const url = `https://wa.me/${targetGuardian.phone.replace(/\s+/g, "")}?text=${encodeURIComponent(reportText)}`;
        window.open(url, "_blank");
        setTimeout(() => setError(""), 4000);
      }
    } catch (e) {
      console.error(e);
      setShowAlertModal(true);
    }
  }, [messages]);

  const handleReportButtonClick = useCallback(() => {
    try {
      const stored = window.localStorage.getItem("sahaay_guardian");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.name && parsed.phone) {
          triggerDirectTwilioSend(parsed);
          return;
        }
      }
    } catch (e) {
      console.error(e);
    }
    // If details not added, open modal for user to add details
    setShowAlertModal(true);
  }, [triggerDirectTwilioSend]);

  // Restore a past session from history
  const handleRestoreSession = useCallback((session) => {
    if (session && session.messages) {
      setMessages(session.messages);
      setShowHistoryModal(false);
    }
  }, []);

  // Clear all history logs
  const handleClearHistory = useCallback(() => {
    try {
      window.localStorage.removeItem("sahaay_chat_history");
      setSavedSessions([]);
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Speech recognition (Voice In)
  const startVoiceInput = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = isTelugu ? "te-IN" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError("");
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (e) => {
      if (e.error === "not-allowed") {
        setError(t.micDenied);
      } else {
        setError(t.didNotHear);
      }
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const speechToText = event.results[0][0].transcript;
      handleSendMessage(speechToText);
    };

    recognition.start();
  }, [isTelugu, handleSendMessage, t.micDenied, t.didNotHear]);

  // ==================== EFFECTS ====================

  // Scroll chat thread to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Listen for external demographic stress injections or modal triggers
  useEffect(() => {
    if (injectedMessage) {
      if (injectedMessage.sendTwilioDirect && injectedMessage.guardian) {
        triggerDirectTwilioSend(injectedMessage.guardian);
      } else if (injectedMessage.openModal) {
        setShowAlertModal(true);
      } else if (injectedMessage.text) {
        handleSendMessage(injectedMessage.text);
      }
    }
  }, [injectedMessage, triggerDirectTwilioSend, handleSendMessage]);

  // Refresh history list when history modal state turns true
  useEffect(() => {
    if (showHistoryModal) {
      loadHistoryFromStorage();
    }
  }, [showHistoryModal, loadHistoryFromStorage]);

  // Auto-save history logs silently to localStorage on message updates
  useEffect(() => {
    if (messages.length > 2) {
      try {
        const raw = window.localStorage.getItem("sahaay_chat_history");
        let list = raw ? JSON.parse(raw) : [];
        const sessionId = profile.sessionId || "current_session";
        
        const timestamp = new Date().toLocaleString();
        const firstUserMsg = messages.find(m => m.sender === "user")?.text || "Session Log";
        const previewText = firstUserMsg.length > 35 ? firstUserMsg.slice(0, 35) + "..." : firstUserMsg;

        const sessionObj = {
          id: sessionId,
          date: timestamp,
          messages: messages,
          preview: previewText,
          count: messages.length
        };

        const existingIdx = list.findIndex(s => s.id === sessionId);
        if (existingIdx >= 0) {
          list[existingIdx] = sessionObj;
        } else {
          list.unshift(sessionObj);
        }

        window.localStorage.setItem("sahaay_chat_history", JSON.stringify(list.slice(0, 15)));
      } catch (e) {
        console.error("Failed to save session history", e);
      }
    }
  }, [messages, profile.sessionId]);

  return (
    <div className="flex flex-col bg-white dark:bg-black border border-black/10 dark:border-white/10 rounded-2xl w-full max-w-lg mx-auto h-[550px] max-h-[calc(100vh-180px)] min-h-[420px] text-black dark:text-white overflow-hidden shadow-2xl relative transition-colors duration-300">
      {/* Disclaimer */}
      <div
        role="alert"
        aria-live="polite"
        className="bg-black/5 dark:bg-white/5 border-b border-black/10 dark:border-white/10 text-black/80 dark:text-gray-200 text-xs py-3 px-4 text-center leading-relaxed font-semibold select-none"
      >
        {t.disclaimer}
      </div>

      {/* Header */}
      <div className="flex justify-between items-center px-4 py-3 bg-black/5 dark:bg-white/5 border-b border-black/10 dark:border-white/10 gap-2 select-none">
        <div className="flex items-center gap-2">
          <span className="text-black dark:text-white animate-pulse">●</span>
          <span className="font-black text-xs sm:text-sm">{t.chatbotTitle}</span>
        </div>
        
        {/* Header control buttons */}
        <div className="flex items-center gap-1.5">
          {/* History Button */}
          <Button
            onClick={() => setShowHistoryModal(true)}
            variant="secondary"
            className="text-[10px] px-2 py-1.5"
            ariaLabel="Open chat history"
          >
            {t.historyButton}
          </Button>

          {/* Supporter Alert Button */}
          <Button
            onClick={handleReportButtonClick}
            variant="danger"
            className="text-[10px] px-2 py-1.5"
            ariaLabel="Send emergency supporter alert"
          >
            {t.supporterAlert}
          </Button>

          {/* Settings Dropdown Button */}
          <div className="relative">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="text-xs px-2.5 py-1.5 bg-transparent border border-black/20 dark:border-white/20 hover:bg-black/5 dark:hover:bg-white/5 rounded-lg flex items-center gap-1 font-bold transition-colors text-black dark:text-white"
              aria-label="Open settings menu"
            >
              {t.controls} <span className="text-[10px]">▼</span>
            </button>

            {showSettings && (
              <>
                {/* Click-out backdrop overlay */}
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setShowSettings(false)}
                />
                
                {/* Dropdown Card */}
                <div 
                  role="menu"
                  className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#111111] border border-black/10 dark:border-white/10 rounded-xl shadow-2xl z-50 p-3 space-y-4 animate-slideDown animate-fadeIn"
                >
                  <div className="text-xs font-bold text-black/50 dark:text-gray-400 border-b border-black/5 dark:border-white/5 pb-1 select-none">Chat Options</div>
                  
                  {/* Language Selector */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-black/40 dark:text-gray-400 block select-none">Preferred Language</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Button
                        onClick={() => {
                          setLang("english");
                          setShowSettings(false);
                        }}
                        variant={lang === "english" ? "primary" : "secondary"}
                        className="py-1.5 text-[10px] w-full"
                      >
                        🇬🇧 English
                      </Button>
                      <Button
                        onClick={() => {
                          setLang("telugu");
                          setShowSettings(false);
                        }}
                        variant={lang === "telugu" ? "primary" : "secondary"}
                        className="py-1.5 text-[10px] w-full"
                      >
                        🇮🇳 తెలుగు
                      </Button>
                    </div>
                  </div>

                  {/* Mode Selector */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-black/40 dark:text-gray-400 block select-none">Input Mode</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <Button
                        onClick={() => {
                          setMode("chat");
                          setShowSettings(false);
                        }}
                        variant={mode === "chat" ? "primary" : "secondary"}
                        className="py-1.5 text-[10px] w-full"
                      >
                        💬 Text
                      </Button>
                      <Button
                        onClick={() => {
                          setMode("speak");
                          setShowSettings(false);
                        }}
                        variant={mode === "speak" ? "primary" : "secondary"}
                        className="py-1.5 text-[10px] w-full"
                      >
                        🎙️ Voice
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {onBack && (
            <Button
              onClick={onBack}
              variant="secondary"
              className="text-[10px] px-2 py-1.5"
              ariaLabel="Reset chat wizard"
            >
              {t.reset}
            </Button>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm transition-all duration-300 relative group leading-relaxed ${
                msg.sender === "user"
                  ? "bg-black text-white dark:bg-white dark:text-black rounded-tr-none font-bold border border-black dark:border-white"
                  : "bg-black/5 dark:bg-white/10 text-black dark:text-white rounded-tl-none border border-black/10 dark:border-white/10"
              }`}
            >
              {msg.text}
              {msg.sender === "ai" && idx > 0 && (
                <div className="mt-1.5 pt-1 border-t border-black/5 dark:border-white/5 flex justify-end gap-2.5">
                  {activeSpeechIdx === idx && speechState === "speaking" && (
                    <button
                      onClick={handlePauseSpeech}
                      className="text-[10px] text-black/60 dark:text-gray-300 font-extrabold hover:underline select-none focus:outline-none"
                    >
                      <span>⏸️</span> {isTelugu ? "పాజ్" : "Pause"}
                    </button>
                  )}
                  {activeSpeechIdx === idx && speechState === "paused" && (
                    <button
                      onClick={handleResumeSpeech}
                      className="text-[10px] text-black/60 dark:text-gray-300 font-extrabold hover:underline select-none focus:outline-none"
                    >
                      <span>▶️</span> {isTelugu ? "ప్లే" : "Resume"}
                    </button>
                  )}
                  {activeSpeechIdx === idx && (speechState === "speaking" || speechState === "paused") && (
                    <button
                      onClick={handleStopSpeech}
                      className="text-[10px] text-rose-600 dark:text-rose-400 font-extrabold hover:underline select-none focus:outline-none"
                    >
                      <span>⏹️</span> {isTelugu ? "ఆపు" : "Stop"}
                    </button>
                  )}
                  {activeSpeechIdx !== idx && (
                    <button
                      onClick={() => speakText(msg.text, idx)}
                      className="text-[10px] text-black/60 dark:text-gray-300 font-extrabold hover:underline transition-colors flex items-center gap-1 select-none focus:outline-none"
                      aria-label="Read message aloud"
                    >
                      {t.listen}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-black/5 dark:bg-white/10 text-black/50 dark:text-gray-300 rounded-2xl rounded-tl-none px-4 py-2.5 text-sm animate-pulse border border-black/10 dark:border-white/10">
              {t.thinking}
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions (Zero-Typing) */}
      <div className="px-4 py-2 flex gap-1.5 overflow-x-auto border-t border-black/10 dark:border-white/10 bg-black/5 dark:bg-black/20 select-none">
        {suggestions.map((sug, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(sug)}
            disabled={loading}
            className="px-3 py-1.5 bg-transparent border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white rounded-full text-xs text-black/60 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors whitespace-nowrap active:scale-95 disabled:opacity-50"
          >
            {sug}
          </button>
        ))}
      </div>

      {/* Inputs (Based on mode state) */}
      <div className="p-3 bg-black/5 dark:bg-white/5 border-t border-black/10 dark:border-white/10 flex gap-2 items-center">
        {mode === "speak" ? (
          <Button
            onClick={startVoiceInput}
            variant={isListening ? "danger" : "secondary"}
            disabled={loading || isListening}
            className={`w-full py-3.5 ${isListening ? "animate-pulse" : ""}`}
            ariaLabel="Activate voice input"
          >
            <span>🎙️</span>
            <span>{isListening ? t.listeningSpeakNow : t.tapToSpeak}</span>
          </Button>
        ) : (
          <>
            <Input
              placeholder={t.typePlaceholder}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1"
              ariaLabel="Chat text input"
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage(inputValue)}
            />
            <Button
              onClick={() => handleSendMessage(inputValue)}
              disabled={loading || !inputValue.trim()}
              className="h-11 px-4 text-sm font-black border border-black dark:border-white"
              ariaLabel="Send chat message"
            >
              {t.send}
            </Button>
          </>
        )}
      </div>

      {/* Modular AlertModal */}
      <AlertModal
        isOpen={showAlertModal}
        onClose={() => setShowAlertModal(false)}
        messages={messages}
        isTelugu={isTelugu}
        setError={setError}
      />

      {/* Chat History View Modal */}
      {showHistoryModal && (
        <div className="absolute inset-0 bg-white dark:bg-black border border-black/10 dark:border-white/10 text-black dark:text-white z-50 flex flex-col p-5 animate-fadeIn overflow-y-auto">
          <div className="flex justify-between items-center border-b border-black/10 dark:border-white/10 pb-3 mb-4 select-none">
            <h3 className="text-sm font-black tracking-tight">{t.historyTitle}</h3>
            <Button
              onClick={() => setShowHistoryModal(false)}
              variant="secondary"
              className="text-[10px] px-2.5 py-1"
            >
              {t.close}
            </Button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {savedSessions.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-2 select-none">
                <span className="text-2xl">📜</span>
                <p className="text-xs text-black/50 dark:text-gray-400 font-semibold">{t.historyEmpty}</p>
              </div>
            ) : (
              savedSessions.map((session, index) => (
                <div
                  key={index}
                  onClick={() => handleRestoreSession(session)}
                  className="p-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 hover:border-black dark:hover:border-white rounded-xl transition-all cursor-pointer space-y-1.5 select-none"
                >
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-extrabold text-black dark:text-white">{session.date}</span>
                    <span className="px-2 py-0.5 rounded bg-black/10 dark:bg-white/10 font-bold">
                      {session.count} msgs
                    </span>
                  </div>
                  <p className="text-xs text-black/70 dark:text-gray-300 italic font-mono truncate">
                    &quot;{session.preview}&quot;
                  </p>
                </div>
              ))
            )}
          </div>

          {savedSessions.length > 0 && (
            <div className="pt-3 border-t border-black/10 dark:border-white/10 mt-3 flex justify-end">
              <Button
                onClick={handleClearHistory}
                variant="secondary"
                className="text-[10px] px-3 py-1.5 text-rose-600 dark:text-rose-400"
              >
                {t.clearHistory}
              </Button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="bg-black text-white dark:bg-white dark:text-black text-[10px] py-1.5 px-4 text-center font-bold animate-fadeIn">
          {error}
        </div>
      )}
    </div>
  );
}
