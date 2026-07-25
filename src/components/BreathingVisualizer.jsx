"use client";
import React, { useState, useEffect } from "react";

export default function BreathingVisualizer({ onClose }) {
  const [phase, setPhase] = useState("Inhale"); // Inhale, Hold, Exhale
  const [timeLeft, setTimeLeft] = useState(4); // seconds left in current phase
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!isActive) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Transition to next phase
          if (phase === "Inhale") {
            setPhase("Hold");
            return 4; // hold for 4 seconds
          } else if (phase === "Hold") {
            setPhase("Exhale");
            return 4; // exhale for 4 seconds
          } else {
            setPhase("Inhale");
            return 4; // inhale for 4 seconds
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, isActive]);

  // Determine scaling classes based on phase
  const getScaleClass = () => {
    if (phase === "Inhale") return "scale-[1.6] duration-[4000ms]";
    if (phase === "Hold") return "scale-[1.6] duration-[4000ms]";
    return "scale-[1.0] duration-[4000ms]";
  };

  const getPhaseColor = () => {
    if (phase === "Inhale") return "from-teal-400 to-cyan-500 shadow-teal-500/50";
    if (phase === "Hold") return "from-indigo-400 to-purple-500 shadow-indigo-500/50";
    return "from-emerald-400 to-teal-500 shadow-emerald-500/50";
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl w-full max-w-md mx-auto text-white">
      <div className="flex justify-between w-full mb-4 items-center">
        <h3 className="text-lg font-semibold text-teal-300">Calming Breathing Guide</h3>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-1"
            aria-label="Close breathing guide"
          >
            ✕
          </button>
        )}
      </div>

      <p className="text-sm text-gray-300 mb-8 text-center">
        Follow the pulsing circle to help slow down your nervous system.
      </p>

      {/* Pulsing Breathing Circle */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-8">
        {/* Outer breathing ring */}
        <div
          className={`absolute rounded-full bg-gradient-to-br transition-all ease-in-out w-36 h-36 opacity-30 blur-xl ${getScaleClass()} ${getPhaseColor()}`}
        ></div>

        {/* Dynamic circle */}
        <div
          className={`w-32 h-32 rounded-full bg-gradient-to-br flex flex-col items-center justify-center shadow-lg transition-transform ease-in-out ${getScaleClass()} ${getPhaseColor()}`}
        >
          <span className="text-2xl font-bold tracking-wide select-none drop-shadow">
            {phase}
          </span>
          <span className="text-xs opacity-75 mt-1 select-none font-semibold">
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex gap-4 w-full">
        <button
          onClick={() => setIsActive(!isActive)}
          className={`flex-1 py-3 px-4 rounded-xl font-medium transition-all ${
            isActive
              ? "bg-white/10 hover:bg-white/20 border border-white/10 text-white"
              : "bg-teal-500 hover:bg-teal-600 text-black shadow-lg shadow-teal-500/20"
          }`}
          aria-label={isActive ? "Pause breathing guide" : "Resume breathing guide"}
        >
          {isActive ? "Pause" : "Resume"}
        </button>
        <button
          onClick={() => {
            setPhase("Inhale");
            setTimeLeft(4);
            setIsActive(true);
          }}
          className="px-4 py-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-xl text-gray-300 transition-colors"
          aria-label="Reset breathing cycle"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
