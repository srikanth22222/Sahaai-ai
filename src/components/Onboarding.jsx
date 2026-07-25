"use client";
import React, { useState } from "react";

export default function Onboarding({ onComplete }) {
  const [role, setRole] = useState("recovery"); // recovery | caregiver
  const [supporterName, setSupporterName] = useState("");
  const [supporterPhone, setSupporterPhone] = useState("");
  const [triggers, setTriggers] = useState([]);
  const [copingActivities, setCopingActivities] = useState([]);
  const [tone, setTone] = useState("gentle");

  const commonTriggers = ["Stress", "Fatigue", "Social Gatherings", "Loneliness", "Boredom", "Anxiety"];
  const commonCoping = ["Deep Breathing", "Calling Supporter", "Sensory Grounding", "Walking", "Journaling"];

  const toggleTrigger = (trig) => {
    setTriggers((prev) =>
      prev.includes(trig) ? prev.filter((t) => t !== trig) : [...prev, trig]
    );
  };

  const toggleCoping = (act) => {
    setCopingActivities((prev) =>
      prev.includes(act) ? prev.filter((a) => a !== act) : [...prev, act]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete({
      role,
      supporterName,
      supporterPhone,
      triggers: triggers.join(", "),
      copingActivities: copingActivities.join(", "),
      tone,
    });
  };

  return (
    <div className="max-w-xl mx-auto p-6 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl text-white shadow-xl">
      <h2 className="text-2xl font-bold text-teal-300 mb-2">Welcome to Sahaay AI</h2>
      <p className="text-sm text-gray-300 mb-6">
        Let's configure your safety plan to keep you supported when cognitive load is highest.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Role Selection */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-200">What is your role?</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setRole("recovery")}
              className={`p-4 rounded-xl border text-sm font-bold transition-all flex flex-col items-center gap-1 ${
                role === "recovery"
                  ? "bg-teal-500 text-black border-teal-400"
                  : "bg-white/5 text-gray-300 border-white/10 hover:bg-white/10"
              }`}
            >
              🌱 I'm in Recovery
            </button>
            <button
              type="button"
              onClick={() => setRole("caregiver")}
              className={`p-4 rounded-xl border text-sm font-bold transition-all flex flex-col items-center gap-1 ${
                role === "caregiver"
                  ? "bg-teal-500 text-black border-teal-400"
                  : "bg-white/5 text-gray-300 border-white/10 hover:bg-white/10"
              }`}
            >
              🤝 I support someone
            </button>
          </div>
        </div>

        {/* Supporter Settings */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-200">Emergency Supporter Contact</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="supporter-name" className="block text-xs text-gray-400 mb-1">Supporter Name</label>
              <input
                id="supporter-name"
                type="text"
                placeholder="e.g. Maya"
                value={supporterName}
                onChange={(e) => setSupporterName(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
              />
            </div>
            <div>
              <label htmlFor="supporter-phone" className="block text-xs text-gray-400 mb-1">Supporter Phone / WhatsApp</label>
              <input
                id="supporter-phone"
                type="tel"
                placeholder="e.g. +91 98765 43210"
                value={supporterPhone}
                onChange={(e) => setSupporterPhone(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>
        </div>

        {/* Trigger Selection (Only for Recovery role) */}
        {role === "recovery" && (
          <>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-200">What triggers you? (Select all that apply)</label>
              <div className="flex flex-wrap gap-2">
                {commonTriggers.map((trig, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleTrigger(trig)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      triggers.includes(trig)
                        ? "bg-teal-500/20 border-teal-400 text-teal-300"
                        : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    {trig}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-200">Your preferred coping activities</label>
              <div className="flex flex-wrap gap-2">
                {commonCoping.map((act, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleCoping(act)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      copingActivities.includes(act)
                        ? "bg-teal-500/20 border-teal-400 text-teal-300"
                        : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                    }`}
                  >
                    {act}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* AI Script tone */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-200">AI Emergency Script Tone</label>
          <div className="grid grid-cols-4 gap-2 text-xs">
            {["gentle", "direct", "brief", "urgent"].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTone(t)}
                className={`py-2 rounded-lg border font-bold capitalize transition-colors ${
                  tone === t
                    ? "bg-teal-500 text-black border-teal-400"
                    : "bg-white/5 text-gray-300 border-white/10 hover:bg-white/10"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-3 bg-teal-500 hover:bg-teal-600 active:scale-[0.98] text-black font-bold rounded-xl transition-all shadow-lg shadow-teal-500/20 mt-4"
        >
          Create Safety Plan & Enter Dashboard
        </button>
      </form>
    </div>
  );
}
