"use client";
import React, { useState, useEffect } from "react";
import Onboarding from "@/components/Onboarding";
import Dashboard from "@/components/Dashboard";
import CrisisIntervention from "@/components/CrisisIntervention";
import CaregiverDashboard from "@/components/CaregiverDashboard";
import ResourceLibrary from "@/components/ResourceLibrary";

export default function Home() {
  const [profile, setProfile] = useState(null);
  const [activeScreen, setActiveScreen] = useState("dashboard"); // dashboard, crisis, caregiver, resources
  const [loading, setLoading] = useState(true);

  // Load profile from localStorage if exists (prevents mock state requirement)
  useEffect(() => {
    try {
      const stored = localStorage.getItem("sahaay_profile");
      if (stored) {
        setProfile(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load local storage profile:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleOnboardingComplete = (data) => {
    setProfile(data);
    localStorage.setItem("sahaay_profile", JSON.stringify(data));
    setActiveScreen("dashboard");
  };

  const handleResetProfile = () => {
    if (confirm("Are you sure you want to reset your safety plan? This will clear your settings.")) {
      setProfile(null);
      localStorage.removeItem("sahaay_profile");
      setActiveScreen("dashboard");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0b0d] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-teal-400"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b0c10] via-[#1f2833] to-[#0b0c10] text-gray-100 flex flex-col font-sans">
      {/* Header bar */}
      <header className="sticky top-0 z-40 bg-[#0b0c10]/80 backdrop-blur-md border-b border-white/5 py-4 px-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xl">🌱</span>
          <h1 className="text-lg font-extrabold tracking-tight text-white">
            Sahaay <span className="text-teal-400">AI</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {profile && (
            <span className="hidden sm:inline-block text-xs bg-white/5 border border-white/10 px-3 py-1 rounded-full text-gray-300">
              Role: <span className="text-teal-400 capitalize">{profile.role}</span>
            </span>
          )}
          <a
            href="tel:112"
            className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 rounded-xl text-xs font-bold text-white transition-all shadow-md shadow-rose-600/20"
            aria-label="Call emergency emergency services 112"
          >
            🚨 Emergency (112)
          </a>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-4xl mx-auto py-8 px-4 sm:px-6 flex flex-col justify-center">
        {!profile ? (
          <Onboarding onComplete={handleOnboardingComplete} />
        ) : (
          <div className="space-y-6">
            {/* View indicators / back to home buttons */}
            {activeScreen !== "dashboard" && (
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setActiveScreen("dashboard")}
                  className="flex items-center gap-2 text-sm text-teal-400 hover:text-teal-300 transition-colors"
                  aria-label="Return to Dashboard"
                >
                  ← Back to Home Dashboard
                </button>
                <span className="text-xs text-gray-400 capitalize font-bold tracking-widest uppercase">
                  {activeScreen} Mode
                </span>
              </div>
            )}

            {/* Screen Router */}
            {activeScreen === "dashboard" && (
              <Dashboard
                profile={profile}
                onTriggerCrisis={() => setActiveScreen("crisis")}
                onViewCaregiver={() => setActiveScreen("caregiver")}
                onViewResources={() => setActiveScreen("resources")}
                onResetProfile={handleResetProfile}
              />
            )}

            {activeScreen === "crisis" && (
              <CrisisIntervention
                profile={profile}
                onBackToDashboard={() => setActiveScreen("dashboard")}
              />
            )}

            {activeScreen === "caregiver" && (
              <CaregiverDashboard
                emergencyContacts={[{ name: profile.supporterName, phone: profile.supporterPhone }]}
              />
            )}

            {activeScreen === "resources" && (
              <ResourceLibrary userState={profile.triggers} />
            )}
          </div>
        )}
      </main>

      {/* Footer copyright */}
      <footer className="py-6 border-t border-white/5 text-center text-[10px] text-gray-500 bg-[#0b0c10]">
        <p>© {new Date().getFullYear()} Sahaay AI. Designed for substance use recovery assistance. Not a substitute for professional medical care.</p>
      </footer>
    </div>
  );
}
