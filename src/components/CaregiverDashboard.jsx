"use client";
import React, { useState } from "react";

export default function CaregiverDashboard({ emergencyContacts = [] }) {
  const [situation, setSituation] = useState("");
  const [loading, setLoading] = useState(false);
  const [coachingData, setCoachingData] = useState(null);
  const [error, setError] = useState("");

  const situations = [
    { label: "Loved one is experiencing a strong craving", value: "strong craving" },
    { label: "Loved one is confrontational / angry", value: "confrontational and angry" },
    { label: "Loved one seems isolated and withdrawn", value: "isolated and refusing connection" },
    { label: "Need to bring up treatment options gently", value: "bringing up treatment without triggering guilt" },
  ];

  const handleFetchCoaching = async (selectedSituation) => {
    setLoading(true);
    setError("");
    setCoachingData(null);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "caregiverCoach",
          payload: { situation: selectedSituation },
        }),
      });

      if (!response.ok) throw new Error("Failed to load caregiver advice.");
      const data = await response.json();
      setCoachingData(data);
    } catch (err) {
      setError(err.message || "Failed to generate tips. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-white">
      {/* Helpline banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl gap-4">
        <div>
          <h4 className="font-bold text-rose-400">Caregiver Crisis Support</h4>
          <p className="text-xs text-gray-300">If you suspect an overdose or acute medical risk, dial emergency services immediately.</p>
        </div>
        <a
          href="tel:14446"
          className="px-4 py-2 bg-rose-600 hover:bg-rose-500 rounded-lg text-xs font-bold transition-all flex items-center gap-2 text-white"
          aria-label="Call national de-addiction helpline 14446"
        >
          📞 Call 14446 (Toll-Free Helpline)
        </a>
      </div>

      {/* Decision tree helper */}
      <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
        <h3 className="text-lg font-semibold text-teal-300">Emergency Response Guide</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-red-950/20 border border-red-900/30 rounded-xl space-y-1">
            <span className="text-xs font-bold text-red-400">1. Unconscious?</span>
            <p className="text-xs text-gray-300">Lay them on their side. Check breathing. Call ambulance (108/112) immediately.</p>
          </div>
          <div className="p-3 bg-amber-950/20 border border-amber-900/30 rounded-xl space-y-1">
            <span className="text-xs font-bold text-amber-400">2. Self-Harm Threat?</span>
            <p className="text-xs text-gray-300">Remove hazards. Remain calm. Speak gently. Keep distance if they are agitated.</p>
          </div>
          <div className="p-3 bg-teal-950/20 border border-teal-900/30 rounded-xl space-y-1">
            <span className="text-xs font-bold text-teal-400">3. Suspected Relapse?</span>
            <p className="text-xs text-gray-300">Do not argue. Ensure they are safe. Call a supportive contact or counselor.</p>
          </div>
        </div>
      </div>

      {/* AI Coaching Generator */}
      <div className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-4">
        <h3 className="text-lg font-semibold text-teal-300">"What Should I Say?" — AI Communication Coach</h3>
        <p className="text-sm text-gray-300">Select a common situation below to receive AI-guided scripts and response boundaries.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {situations.map((sit, idx) => (
            <button
              key={idx}
              onClick={() => handleFetchCoaching(sit.value)}
              className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-left text-xs transition-colors hover:border-teal-500/30 text-gray-200"
              aria-label={`Get tips for: ${sit.label}`}
            >
              {sit.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="py-8 flex flex-col items-center justify-center gap-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-400"></div>
            <p className="text-xs text-gray-400 animate-pulse">Generating coaching advice...</p>
          </div>
        )}

        {error && <p className="text-xs text-rose-400">{error}</p>}

        {coachingData && (
          <div className="space-y-4 pt-4 border-t border-white/10 animate-fadeIn">
            {/* What to Say */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-emerald-400">✔️ Constructive Communication to Use:</h4>
              <ul className="space-y-2">
                {coachingData.whatToSay?.map((item, idx) => (
                  <li key={idx} className="p-3 bg-emerald-950/15 border border-emerald-900/20 rounded-xl text-xs text-gray-200 leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* What to Avoid */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-rose-400">❌ Traps to Avoid (May Escalation):</h4>
              <ul className="space-y-2">
                {coachingData.whatToAvoid?.map((item, idx) => (
                  <li key={idx} className="p-3 bg-rose-950/15 border border-rose-900/20 rounded-xl text-xs text-gray-200 leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            {/* Safety & De-escalation steps */}
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-teal-400">🛡️ Safety & Boundary Steps:</h4>
              <ul className="space-y-1 list-disc list-inside text-xs text-gray-300 leading-relaxed">
                {coachingData.safetySteps?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
