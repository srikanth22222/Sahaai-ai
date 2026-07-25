"use client";
import React, { useState, useEffect, useCallback } from "react";
import Button from "./ui/Button";
import Input from "./ui/Input";
import { TRANSLATIONS } from "../constants/translations";

export default function AlertModal({ isOpen, onClose, messages, isTelugu, setError }) {
  const langKey = isTelugu ? "telugu" : "english";
  const t = TRANSLATIONS[langKey];

  // Initialize states cleanly from localStorage directly to avoid cascading render effects
  const [guardian, setGuardian] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem("sahaay_guardian");
        return stored ? JSON.parse(stored) : null;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [guardianName, setGuardianName] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem("sahaay_guardian");
        return stored ? JSON.parse(stored).name || "" : "";
      } catch (e) {
        return "";
      }
    }
    return "";
  });

  const [guardianPhone, setGuardianPhone] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem("sahaay_guardian");
        return stored ? JSON.parse(stored).phone || "" : "";
      } catch (e) {
        return "";
      }
    }
    return "";
  });

  const [curatingAlert, setCuratingAlert] = useState(false);
  const [curatedReport, setCuratedReport] = useState(null);
  const [twilioStatus, setTwilioStatus] = useState(""); // sending | success | fallback

  // Phone Validation Regex
  const validatePhoneNumber = useCallback((num) => {
    const regex = /^\+[1-9]\d{9,14}$/;
    return regex.test(num.trim().replace(/\s+/g, ""));
  }, []);

  // Save guardian details to local storage
  const handleSaveGuardian = useCallback((e) => {
    e.preventDefault();
    setError("");
    const cleanPhone = guardianPhone.trim().replace(/\s+/g, "");

    if (!guardianName.trim()) {
      setError(t.nameRequiredError);
      return;
    }
    if (!validatePhoneNumber(cleanPhone)) {
      setError(t.validationError);
      return;
    }

    const g = { name: guardianName.trim(), phone: cleanPhone };
    setGuardian(g);
    window.localStorage.setItem("sahaay_guardian", JSON.stringify(g));
  }, [guardianName, guardianPhone, t.nameRequiredError, t.validationError, validatePhoneNumber, setError]);

  // Compile report from active chat log
  const handleCurateAlertFromChat = useCallback(async (activeGuardian = guardian) => {
    if (!activeGuardian) return;
    setCuratingAlert(true);
    setTwilioStatus("");
    setCuratedReport(null);
    try {
      const chatContext = messages
        .slice(-8)
        .map((m) => `${m.sender === "user" ? "User Distress" : "Companion Guidance"}: ${m.text}`)
        .join("\n");

      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "curateReport",
          payload: {
            transcript: chatContext || "User opened emergency portal.",
            supporterName: activeGuardian.name,
          },
        }),
      });

      if (!response.ok) throw new Error("Curation failed.");
      const data = await response.json();
      setCuratedReport(data);
    } catch (e) {
      console.error(e);
      setError(t.noReportCompiled);
    } finally {
      setCuratingAlert(false);
    }
  }, [messages, guardian, setError, t.noReportCompiled]);

  // Send WhatsApp Alert programmatically using Twilio API, fallback to wa.me links
  const handleSendTwilioAlert = useCallback(async () => {
    if (!curatedReport || !guardian) return;
    setTwilioStatus("sending");
    try {
      const response = await fetch("/api/twilio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: guardian.phone,
          message: curatedReport.formattedText,
        }),
      });

      if (response.ok) {
        setTwilioStatus("success");
      } else {
        setTwilioStatus("fallback");
        setTimeout(() => {
          const url = `https://wa.me/${guardian.phone.replace(/\s+/g, "")}?text=${encodeURIComponent(curatedReport.formattedText)}`;
          window.open(url, "_blank");
          setTwilioStatus("");
        }, 1200);
      }
    } catch (e) {
      console.error("Twilio send failed, triggering fallback", e);
      setTwilioStatus("fallback");
      setTimeout(() => {
        const url = `https://wa.me/${guardian.phone.replace(/\s+/g, "")}?text=${encodeURIComponent(curatedReport.formattedText)}`;
        window.open(url, "_blank");
        setTwilioStatus("");
      }, 1200);
    }
  }, [curatedReport, guardian]);

  // ==================== EFFECTS ====================

  // Load guardian details if changed from localStorage on Modal Open
  useEffect(() => {
    if (isOpen) {
      try {
        const stored = window.localStorage.getItem("sahaay_guardian");
        if (stored) {
          const parsed = JSON.parse(stored);
          setGuardian(parsed);
          setGuardianName(parsed.name || "");
          setGuardianPhone(parsed.phone || "");
        }
      } catch (e) {
        console.error("Failed to load settings", e);
      }
    }
  }, [isOpen]);

  // Trigger report curation automatically once a guardian is loaded
  useEffect(() => {
    if (isOpen && guardian) {
      handleCurateAlertFromChat(guardian);
    }
  }, [isOpen, guardian, handleCurateAlertFromChat]);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 bg-white dark:bg-black border border-black/10 dark:border-white/10 text-black dark:text-white z-50 flex flex-col p-6 animate-fadeIn overflow-y-auto">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-black/10 dark:border-white/10 pb-3 mb-4 select-none">
        <h3 className="text-sm font-black tracking-tight">{t.alertModalTitle}</h3>
        <Button
          onClick={onClose}
          variant="secondary"
          className="text-[10px] px-2.5 py-1"
        >
          {t.close}
        </Button>
      </div>

      {/* Form setup if no guardian details */}
      {!guardian ? (
        <form onSubmit={handleSaveGuardian} className="space-y-4 my-auto">
          <p className="text-xs text-black/60 dark:text-gray-300 text-center leading-relaxed">
            {t.setupInstructions}
          </p>
          
          <Input
            label={t.guardianNameLabel}
            required
            placeholder="e.g. Mom, Father, Sponsor"
            value={guardianName}
            onChange={(e) => setGuardianName(e.target.value)}
          />

          <Input
            label={t.guardianPhoneLabel}
            type="tel"
            required
            placeholder="e.g. +919876543210"
            value={guardianPhone}
            onChange={(e) => setGuardianPhone(e.target.value)}
          />
          
          <p className="text-[10px] text-black/60 dark:text-gray-400 mt-1 leading-normal select-none italic text-left">
            {t.sandboxNote}
          </p>

          <Button
            type="submit"
            className="w-full py-3 text-xs"
          >
            {t.saveSupporter}
          </Button>
        </form>
      ) : (
        <div className="flex-1 flex flex-col space-y-4 justify-between">
          {/* Recipient Details display */}
          <div className="p-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl flex justify-between items-center text-xs select-none">
            <div>
              <span className="text-[9px] uppercase font-bold text-black/40 dark:text-gray-400 block">{t.recipientLabel}</span>
              <span className="font-extrabold">{guardian.name}</span> <span className="text-black/60 dark:text-gray-300">({guardian.phone})</span>
            </div>
            <button
              onClick={() => setGuardian(null)}
              className="text-[10px] text-black dark:text-white underline hover:opacity-80 font-bold focus:outline-none"
            >
              {t.edit}
            </button>
          </div>

          {/* Loader during automatic curation */}
          {curatingAlert && (
            <div className="flex-1 flex flex-col items-center justify-center space-y-2 py-6 select-none">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black dark:border-white"></div>
              <span className="text-xs text-black/60 dark:text-white/60 animate-pulse">{t.compilingReport}</span>
            </div>
          )}

          {/* Curated output display */}
          {curatedReport && !curatingAlert && (
            <div className="space-y-3 flex-1 flex flex-col justify-end animate-fadeIn">
              <p className="text-xs text-black/60 dark:text-gray-300 text-center leading-relaxed mb-auto mt-2 select-none">
                {t.reportDescription}
              </p>

              <div className="flex justify-between items-center text-xs select-none">
                <span className="text-black/50 dark:text-gray-400">{t.riskAssessmentLabel}</span>
                <span className="px-2 py-0.5 rounded font-extrabold text-[10px] border border-black dark:border-white">
                  {t.riskLevelValue(curatedReport.riskLevel)}
                </span>
              </div>

              <div className="p-3 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-xl text-xs font-mono max-h-44 overflow-y-auto whitespace-pre-wrap text-black/80 dark:text-gray-300 leading-relaxed">
                {curatedReport.formattedText}
              </div>

              {/* Twilio send trigger */}
              <Button
                onClick={handleSendTwilioAlert}
                variant={twilioStatus === "success" ? "success" : "primary"}
                disabled={twilioStatus === "sending" || twilioStatus === "success"}
                className="w-full py-3.5 text-xs"
              >
                {twilioStatus === "sending" && t.sendingTwilio}
                {twilioStatus === "success" && t.sentSuccess}
                {twilioStatus === "fallback" && t.sentFallback}
                {(!twilioStatus || twilioStatus === "") && t.sendWhatsappTwilio}
              </Button>

              {(curatedReport.riskLevel === "Critical" || curatedReport.riskLevel === "High") && guardian && (
                <button
                  onClick={() => {
                    const url = `https://wa.me/${guardian.phone.replace(/\s+/g, "")}?text=${encodeURIComponent(curatedReport.formattedText)}`;
                    window.open(url, "_blank");
                  }}
                  className="w-full py-3 bg-black text-white dark:bg-white dark:text-black hover:opacity-85 text-center font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 border border-black dark:border-white active:scale-95 select-none"
                >
                  {t.callEmergency}
                </button>
              )}
            </div>
          )}

          {/* Compile Retry trigger if something failed */}
          {!curatedReport && !curatingAlert && (
            <div className="flex-grow flex flex-col justify-center items-center space-y-4">
              <p className="text-xs text-black/60 dark:text-gray-300 text-center">
                {t.noReportCompiled}
              </p>
              <Button
                onClick={() => handleCurateAlertFromChat()}
                variant="secondary"
                className="py-2.5 px-6 text-xs"
              >
                {t.compileActiveReport}
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
