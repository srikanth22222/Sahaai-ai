"use client";
import React, { useState, useEffect } from "react";
import BreathingVisualizer from "./BreathingVisualizer";

export default function Dashboard({ profile, onTriggerCrisis, onViewCaregiver, onViewResources, onResetProfile }) {
  const [streak, setStreak] = useState(5); // default streak
  const [timerLeft, setTimerLeft] = useState(0); // Craving delay timer in seconds
  const [journalText, setJournalText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [showBreathing, setShowBreathing] = useState(false);
  const [journalError, setJournalError] = useState("");

  const reasons = [
    "My physical and mental health.",
    `Staying present for my supporter, ${profile.supporterName}.`,
    "Financial freedom and daily clarity.",
    "Achieving my personal and career goals.",
  ];

  // Craving countdown timer logic (10-minute urge surfing countdown)
  useEffect(() => {
    if (timerLeft <= 0) return;
    const timer = setInterval(() => {
      setTimerLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timerLeft]);

  const handleStartTimer = () => {
    setTimerLeft(600); // 10 minutes = 600 seconds
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  // Voice Note Journal using Web Speech API
  const handleVoiceJournal = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setJournalError("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
      setJournalError("");
      setJournalText("");
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.onerror = () => {
      setJournalError("Failed to record. Please try speaking again.");
      setIsRecording(false);
    };

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      setJournalText(text);
    };

    recognition.start();
  };

  return (
    <div className="space-y-6 text-white max-w-2xl mx-auto">
      {/* Quick Action Crisis Button (Highly Visible) */}
      <button
        onClick={onTriggerCrisis}
        className="w-full py-5 bg-rose-600 hover:bg-rose-500 active:scale-[0.99] text-white font-bold text-xl rounded-2xl transition-all shadow-xl shadow-rose-600/30 flex items-center justify-center gap-3 animate-pulse"
        aria-label="Trigger crisis craving help dashboard"
      >
        🚨 I'M HAVING A CRAVING
      </button>

      {/* Main recovery dashboard grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Streak Counter */}
        <div className="p-5 bg-white/5 border border-white/10 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-gray-400">Recovery Journey</h4>
            <p className="text-3xl font-extrabold text-teal-300 mt-2">{streak} Days</p>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              onClick={() => setStreak((prev) => prev + 1)}
              className="py-1.5 px-3 bg-teal-500 hover:bg-teal-600 text-black font-bold text-xs rounded-lg transition-colors"
            >
              Check-In Today
            </button>
            <button
              onClick={() => setStreak(0)}
              className="py-1.5 px-3 bg-white/5 hover:bg-white/10 border border-white/5 text-gray-400 hover:text-white text-xs rounded-lg transition-colors"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Craving Delay Timer */}
        <div className="p-5 bg-white/5 border border-white/10 rounded-2xl flex flex-col justify-between">
          <div>
            <h4 className="text-xs uppercase tracking-wider font-bold text-gray-400">Urge Surfing Timer</h4>
            {timerLeft > 0 ? (
              <p className="text-3xl font-mono font-extrabold text-amber-400 mt-2 animate-pulse">
                {formatTime(timerLeft)}
              </p>
            ) : (
              <p className="text-sm text-gray-300 mt-2">Cravings peak and fade within 10 minutes. Can you wait?</p>
            )}
          </div>
          <button
            onClick={handleStartTimer}
            disabled={timerLeft > 0}
            className="w-full py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-white/10 disabled:text-gray-400 text-black font-bold text-xs rounded-lg transition-colors mt-4"
          >
            {timerLeft > 0 ? "Urge Timer Active" : "⏱️ Start 10-Min Urge Surf"}
          </button>
        </div>
      </div>

      {/* Breathing guide collapse */}
      {showBreathing && (
        <div className="animate-slideDown">
          <BreathingVisualizer onClose={() => setShowBreathing(false)} />
        </div>
      )}

      {/* Voice Journal Panel */}
      <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
        <h4 className="text-md font-bold text-teal-300">Voice Note Journal</h4>
        <p className="text-xs text-gray-300">Log your thoughts hands-free when typing feels too hard.</p>

        {journalText && (
          <div className="p-4 bg-black/30 border border-white/5 rounded-xl text-sm italic text-gray-200 min-h-[60px]">
            "{journalText}"
          </div>
        )}

        <button
          onClick={handleVoiceJournal}
          className={`w-full py-3 rounded-xl border text-sm font-semibold transition-all ${
            isRecording
              ? "bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse"
              : "bg-white/5 hover:bg-white/10 border-white/10 text-teal-300"
          }`}
        >
          {isRecording ? "🎙️ Recording... Speak now" : "🎤 Record Journal Note"}
        </button>
        {journalError && <p className="text-xs text-rose-400">{journalError}</p>}
      </div>

      {/* Reasons to stay sober */}
      <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-3">
        <h4 className="text-md font-bold text-teal-300">My Reasons to Stay Sober</h4>
        <ul className="space-y-2">
          {reasons.map((r, idx) => (
            <li key={idx} className="text-xs text-gray-200 flex items-start gap-2">
              <span className="text-teal-400">♥</span> {r}
            </li>
          ))}
        </ul>
      </div>

      {/* Main navigation footer */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-4 border-t border-white/10">
        <button
          onClick={() => setShowBreathing(!showBreathing)}
          className="py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold text-xs text-gray-300 transition-colors"
        >
          🧘 Calming Guide
        </button>
        <button
          onClick={onViewResources}
          className="py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold text-xs text-gray-300 transition-colors"
        >
          📚 Resource Library
        </button>
        {profile.role === "caregiver" && (
          <button
            onClick={onViewCaregiver}
            className="py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold text-xs text-gray-300 transition-colors"
          >
            🤝 Caregiver Panel
          </button>
        )}
        <button
          onClick={onResetProfile}
          className="py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold text-xs text-rose-400 transition-colors"
        >
          ⚙️ Reset Setup
        </button>
      </div>
    </div>
  );
}
