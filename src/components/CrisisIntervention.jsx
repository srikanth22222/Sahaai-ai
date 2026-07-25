"use client";
import React, { useState, useEffect } from "react";
import BreathingVisualizer from "./BreathingVisualizer";

export default function CrisisIntervention({ profile, onBackToDashboard }) {
  const [state, setState] = useState(null); // severe craving, panic, safety alert
  const [loading, setLoading] = useState(false);
  const [intervention, setIntervention] = useState(null);
  const [tone, setTone] = useState(profile.tone || "gentle");
  const [isListening, setIsListening] = useState(false);
  const [isPlayingText, setIsPlayingText] = useState(false);
  const [error, setError] = useState("");
  const [showBreathing, setShowBreathing] = useState(false);

  const crisisStates = [
    { label: "🚨 I'm having a craving", value: "Severe Craving", color: "bg-amber-600 hover:bg-amber-500 shadow-amber-600/20" },
    { label: "😰 I need help now", value: "Anxious / Panicking", color: "bg-rose-600 hover:bg-rose-500 shadow-rose-600/20" },
    { label: "🤝 Contact my supporter", value: "Contact Supporter Needed", color: "bg-teal-600 hover:bg-teal-500 shadow-teal-600/20" },
  ];

  // Browser-native speech recognition for voice notes / hands-free trigger
  const handleVoiceTrigger = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN"; // Target India locale
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setError("");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = () => {
      setError("Voice command not recognized. Please tap instead.");
      setIsListening(false);
    };

    recognition.onresult = (event) => {
      const speechToText = event.results[0][0].transcript.toLowerCase();
      console.log("Speech text received:", speechToText);

      if (speechToText.includes("crave") || speechToText.includes("want to use") || speechToText.includes("drink")) {
        handleTriggerIntervention("Severe Craving");
      } else if (speechToText.includes("help") || speechToText.includes("not safe") || speechToText.includes("panic")) {
        handleTriggerIntervention("Anxious / Panicking");
      } else if (speechToText.includes("contact") || speechToText.includes("supporter") || speechToText.includes("maya")) {
        handleTriggerIntervention("Contact Supporter Needed");
      } else {
        setError(`Heard: "${speechToText}". Try saying 'I have a craving' or 'help me'.`);
      }
    };

    recognition.start();
  };

  // Triggers Gemini intervention
  const handleTriggerIntervention = async (selectedState) => {
    setState(selectedState);
    setLoading(true);
    setError("");
    setIntervention(null);
    setShowBreathing(false);

    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "intervention",
          payload: {
            state: selectedState,
            copingActivities: profile.copingActivities,
            triggers: profile.triggers,
            tone: tone,
            supporterName: profile.supporterName,
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to generate intervention guidelines.");
      const data = await response.json();
      setIntervention(data);
    } catch (err) {
      setError(err.message || "Failed to load intervention. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Regenerates the script when tone is changed
  const handleToneChange = async (newTone) => {
    setTone(newTone);
    if (!state) return;
    setLoading(true);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "regenerateScript",
          payload: {
            state: state,
            tone: newTone,
            supporterName: profile.supporterName,
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to change script tone.");
      const data = await response.json();
      if (intervention) {
        setIntervention({ ...intervention, emergencyScript: data.script });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Browser-native Text-to-Speech (TTS)
  const handlePlayScript = (text) => {
    if (!window.speechSynthesis) {
      setError("Text to speech is not supported in this browser.");
      return;
    }

    if (isPlayingText) {
      window.speechSynthesis.cancel();
      setIsPlayingText(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.onend = () => setIsPlayingText(false);
    utterance.onerror = () => setIsPlayingText(false);

    setIsPlayingText(true);
    window.speechSynthesis.speak(utterance);
  };

  // Clean-up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleCopyText = (text) => {
    navigator.clipboard.writeText(text);
    alert("Script copied to clipboard!");
  };

  return (
    <div className="space-y-6 text-white max-w-2xl mx-auto">
      {/* Zero Typing Dash */}
      {!state && (
        <div className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-6 text-center">
          <h3 className="text-xl font-bold text-teal-300">Quick-Action Crisis Portal</h3>
          <p className="text-sm text-gray-300">Tap one button below or use voice. No typing required.</p>

          <div className="grid grid-cols-1 gap-4">
            {crisisStates.map((btn, idx) => (
              <button
                key={idx}
                onClick={() => handleTriggerIntervention(btn.value)}
                className={`w-full py-5 rounded-2xl font-bold text-lg shadow-lg active:scale-[0.99] transition-all flex items-center justify-center gap-3 text-white ${btn.color}`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          <div className="relative flex items-center justify-center py-4">
            <span className="h-px bg-white/10 w-full absolute"></span>
            <span className="bg-[#0b0c10] px-4 text-xs font-semibold text-gray-400 relative z-10">OR USE VOICE</span>
          </div>

          <button
            onClick={handleVoiceTrigger}
            className={`w-full py-4 rounded-2xl border font-semibold flex items-center justify-center gap-2 transition-all ${
              isListening
                ? "bg-rose-500/20 border-rose-500 text-rose-300 animate-pulse"
                : "bg-white/5 hover:bg-white/10 border-white/10 text-teal-300"
            }`}
            aria-label="Activate voice trigger"
          >
            🎤 {isListening ? "Listening... Speak now" : "Tap to Speak (e.g. 'I don't feel safe')"}
          </button>

          {error && <p className="text-xs text-rose-400 bg-rose-950/20 p-2 rounded-lg">{error}</p>}
        </div>
      )}

      {loading && (
        <div className="py-12 flex flex-col items-center justify-center gap-2">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-400"></div>
          <p className="text-xs text-gray-400 animate-pulse">Personalizing your recovery script & support plan...</p>
        </div>
      )}

      {state && intervention && !loading && (
        <div className="space-y-6 animate-fadeIn">
          {/* Main Calming Screen */}
          <div className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs uppercase tracking-widest font-bold text-teal-400">Assisting State</span>
                <h3 className="text-xl font-bold text-white">{state}</h3>
              </div>
              <button
                onClick={() => {
                  setState(null);
                  setIntervention(null);
                  setShowBreathing(false);
                }}
                className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/5 text-xs rounded-xl text-gray-400 hover:text-white"
              >
                Change state
              </button>
            </div>

            <blockquote className="border-l-4 border-teal-500 pl-4 py-1 italic text-lg text-gray-200">
              "{intervention.calmingPhrase}"
            </blockquote>

            <div className="p-4 bg-teal-950/15 border border-teal-900/20 rounded-xl space-y-1">
              <span className="text-xs font-bold text-teal-400">Grounding Exercise:</span>
              <p className="text-sm text-gray-200">{intervention.groundingInstruction}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
              <button
                onClick={() => setShowBreathing(!showBreathing)}
                className="py-3 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-semibold text-sm transition-all"
              >
                {showBreathing ? "Hide Breathing Visualizer" : "🧘 Start 60-Second Breathing Guide"}
              </button>
              <a
                href={`tel:${profile.supporterPhone}`}
                className="py-3 px-4 bg-teal-500 hover:bg-teal-600 text-black font-semibold rounded-xl text-sm transition-all shadow-md text-center"
              >
                📞 Call Supporter: {profile.supporterName}
              </a>
            </div>
          </div>

          {/* Breathing Guide Panel */}
          {showBreathing && (
            <div className="animate-slideDown">
              <BreathingVisualizer onClose={() => setShowBreathing(false)} />
            </div>
          )}

          {/* AI-Generated Script Panel */}
          <div className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h4 className="text-md font-bold text-teal-300">Generated SMS / Supporter Alert</h4>
              <div className="flex gap-1 text-xs">
                {["gentle", "direct", "brief", "urgent"].map((t) => (
                  <button
                    key={t}
                    onClick={() => handleToneChange(t)}
                    className={`px-2.5 py-1 rounded-md border font-semibold capitalize transition-all ${
                      tone === t
                        ? "bg-teal-500 text-black border-teal-400"
                        : "bg-white/5 text-gray-400 border-white/5 hover:bg-white/10"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 bg-[#08080c] border border-white/5 rounded-xl text-gray-200 text-sm font-mono relative min-h-[80px]">
              {intervention.emergencyScript}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => handlePlayScript(intervention.emergencyScript)}
                className={`py-3.5 px-4 rounded-xl border text-sm font-semibold transition-all ${
                  isPlayingText
                    ? "bg-rose-500/20 border-rose-500 text-rose-300"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-white"
                }`}
              >
                🔊 {isPlayingText ? "Stop Listening" : "Listen Aloud"}
              </button>
              <button
                onClick={() => handleCopyText(intervention.emergencyScript)}
                className="py-3.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-semibold transition-all"
              >
                📋 Copy Script
              </button>
              <a
                href={`sms:${profile.supporterPhone}?body=${encodeURIComponent(intervention.emergencyScript)}`}
                className="py-3.5 px-4 bg-teal-500 hover:bg-teal-600 text-black text-center font-semibold rounded-xl text-sm transition-all"
              >
                💬 Send Message
              </a>
            </div>
          </div>

          {/* Coping Plan & Resources */}
          <div className="p-6 bg-white/5 border border-white/10 rounded-2xl space-y-4">
            <h4 className="text-md font-bold text-teal-300">Suggested Action Plan</h4>
            <ul className="space-y-2">
              {intervention.copingPlan?.map((step, idx) => (
                <li key={idx} className="flex items-center gap-3 text-sm text-gray-200">
                  <span className="w-6 h-6 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-xs font-bold text-teal-300">
                    {idx + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Persistent Back button */}
      <button
        onClick={onBackToDashboard}
        className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-semibold transition-colors text-gray-300"
      >
        Back to Recovery Dashboard
      </button>
    </div>
  );
}
