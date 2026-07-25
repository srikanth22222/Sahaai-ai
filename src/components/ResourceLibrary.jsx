"use client";
import React, { useState } from "react";

export default function ResourceLibrary({ userState }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loadingId, setLoadingId] = useState(null);
  const [summaryData, setSummaryData] = useState(null);
  const [error, setError] = useState("");

  const resources = [
    {
      id: "cravings-1",
      title: "Understanding Cravings & Relapse Prevention",
      category: "cravings",
      summaryShort: "Cravings are temporary physiological urges. Urge Surfing helps you ride them out without acting.",
      content: "Cravings are temporary intense desires to use a substance. They usually peak within 10 to 30 minutes and then fade. The 'Urge Surfing' technique teaches you to visualize the craving as a wave in the ocean that you can ride out using mindfulness and deep breathing, rather than fighting or giving in to it.",
    },
    {
      id: "overdose-1",
      title: "Overdose Awareness & Response Protocols",
      category: "overdose",
      summaryShort: "Critical signs of opioid overdose and when to administer Naloxone (Narcan) and call 108/112.",
      content: "Signs of an overdose include slow or shallow breathing, cold/clammy skin, blue lips or nails, and loss of consciousness. Lay the person in the recovery position (on their side), administer Naloxone (Narcan) if available, and call national ambulance emergency services (112 or local 108) immediately. Stay with them until help arrives.",
    },
    {
      id: "caregiver-1",
      title: "Supporting a Loved One Through Recovery",
      category: "caregiver",
      summaryShort: "How to practice healthy boundary setting, self-care, and support without enabling behaviors.",
      content: "Supporting a loved one requires active listening and avoiding accusations. Practice validation and positive reinforcement for healthy behaviors. Establish clear personal boundaries to protect your mental health and prevent burnout. Realize that you are not responsible for their relapse, but can be a safe space for their recovery.",
    },
    {
      id: "treatment-1",
      title: "Medication-Assisted Treatment (MAT) Guide",
      category: "treatment",
      summaryShort: "Scientific details on how FDA-approved medications reduce cravings and balance brain chemistry.",
      content: "Medication-Assisted Treatment (MAT) combines FDA-approved medications (like Buprenorphine, Methadone, or Naltrexone) with counseling and behavioral therapy. MAT helps normalize brain chemistry, block the euphoric effects of drugs, and relieve physiological cravings, significantly increasing the probability of long-term recovery.",
    },
  ];

  const handleFetchSummary = async (res) => {
    setLoadingId(res.id);
    setError("");
    setSummaryData(null);
    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "summarizeResource",
          payload: {
            title: res.title,
            content: res.content,
            userState: userState || "In recovery",
          },
        }),
      });

      if (!response.ok) throw new Error("Failed to generate AI summary.");
      const data = await response.json();
      setSummaryData({ ...data, id: res.id });
    } catch (err) {
      setError(err.message || "Failed to load summary. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  const filteredResources = resources.filter((res) => {
    const matchesSearch = res.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      res.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || res.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 text-white max-w-2xl mx-auto">
      <div className="space-y-2">
        <h3 className="text-xl font-bold text-teal-300">Educational Resource Library</h3>
        <p className="text-sm text-gray-300">Compassionate, vetted information tailored to your state.</p>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search resources..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
          aria-label="Search resource library"
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-teal-400"
          aria-label="Filter by category"
        >
          <option value="all" className="bg-[#0b0c10]">All Categories</option>
          <option value="cravings" className="bg-[#0b0c10]">Cravings & Relapse</option>
          <option value="overdose" className="bg-[#0b0c10]">Overdose Safety</option>
          <option value="caregiver" className="bg-[#0b0c10]">Caregiver Guides</option>
          <option value="treatment" className="bg-[#0b0c10]">MAT Treatment</option>
        </select>
      </div>

      {error && <p className="text-xs text-rose-400 bg-rose-950/20 p-2 rounded-lg">{error}</p>}

      {/* Resources grid */}
      <div className="space-y-4">
        {filteredResources.map((res) => (
          <div key={res.id} className="p-5 bg-white/5 border border-white/10 rounded-2xl space-y-3">
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider">
                  {res.category === "cravings" ? "Cravings" : res.category === "overdose" ? "Safety" : res.category === "caregiver" ? "Caregiver" : "Treatment"}
                </span>
                <h4 className="text-md font-bold text-white mt-0.5">{res.title}</h4>
              </div>
              <button
                onClick={() => handleFetchSummary(res)}
                disabled={loadingId === res.id}
                className="px-3 py-1.5 bg-teal-500 hover:bg-teal-600 disabled:bg-white/10 disabled:text-gray-400 text-black text-xs font-bold rounded-lg transition-colors shadow"
                aria-label={`Ask AI to summarize: ${res.title}`}
              >
                {loadingId === res.id ? "Analyzing..." : "✨ Ask AI Summary"}
              </button>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed">{res.summaryShort}</p>

            {/* AI Summary Panel */}
            {summaryData && summaryData.id === res.id && (
              <div className="p-4 bg-teal-950/15 border border-teal-900/35 rounded-xl space-y-3 animate-slideDown">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-teal-400">AI Summary:</span>
                  <p className="text-xs text-gray-200 leading-relaxed">{summaryData.summary}</p>
                </div>
                <div className="space-y-1 pt-2 border-t border-teal-900/20">
                  <span className="text-[10px] uppercase font-bold text-teal-400">Why it matters to you right now:</span>
                  <p className="text-xs text-teal-300/90 italic leading-relaxed">{summaryData.relevance}</p>
                </div>
              </div>
            )}
          </div>
        ))}

        {filteredResources.length === 0 && (
          <p className="text-center text-sm text-gray-400 py-8">No resources match your search.</p>
        )}
      </div>
    </div>
  );
}
