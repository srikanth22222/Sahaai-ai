# Sahaay AI - Redefined Recovery & Prevention Platform

Sahaay AI is a GenAI-powered recovery and prevention companion designed to minimize cognitive load during crises. It features a simplified, zero-typing interface containing a wave-animated landing check-in page, a dynamic **Split-Pane Layout** mapping demographic stressors to recovery dispatches, secure server-side **Twilio WhatsApp dispatches**, a premium **Monochrome Light/Dark theme**, and a localized translation directory model.

---

## 🚀 Shipped Features & Architecture

### 1. Minimalist Monochrome (Black & White) Themes
*   **High Contrast Dropdowns:** Added separate Theme (☀/🌙) and Language (🌐) dropdown selectors in the main header bar. Supports strict black-and-white colors:
    *   **Light Mode:** White background (`#ffffff`), black text (`#000000`), and crisp black borders.
    *   **Dark Mode:** Black background (`#000000`), white text (`#ffffff`), and clean white borders.
*   **Theme-Aware Header Text:** Toggling light/dark mode instantly transitions the header brand labels and subtitles using `text-black dark:text-white` classes.
*   **Clean UI Elements:** Removed all accent colors (teals, greens, roses). Buttons and inputs adapt natively using standard monochrome tailwind utilities.

### 2. Localization Dictionary Abstraction (`translations.js`)
*   **Decoupled Text Assets:** Extracted **100% of user-facing text, prompt translations, button labels, warnings, and triggers** out of code files into [translations.js](file:///C:/Users/srika/sahaai%20ai/src/constants/translations.js).
*   **Infinite Ticker Marquee Banner:** Added a scrolling monochrome marquee ticker right below the header bar, scrolling seamlessly from right to left, automatically translating its message:
    *   **Text:** *"Recover and prevent with Sahaay AI. Speak or text with Sahaay AI Bot. Send reports to your loved ones. Pro-Tip: Addressing early physiological stress reduces relapse risks."*
    *   **Sizing:** Ultra-slim height (`py-1`, `font-semibold text-[8px] sm:text-[9.5px]`), perfectly sized to remain non-distracting.

### 3. User Name Onboarding & Split-Pane Dashboard layout (`page.js`)
*   **User Name Entry Step:** Placed a clean name input card right after the 3-second welcome wave screen and before mode selection (`Chat` vs `Speak`).
*   **Personalized Greeting:** Passes the entered user name to `ChatCompanion.jsx`, rendering a personalized companion welcome message (*"Hi [Name], I am your recovery companion..."* / *"నమస్తే [Name] గారికి..."*).
*   **Left Column (Demographics Selector):** 12 highly visible trigger buttons mapped as a 2-column grid at `text-xs font-extrabold` to prevent text overlap:
    *   🎓 **Youth & Students:** Exam Anxiety, Academic Stress, Focus Guide.
    *   👨 **Men's Stress & Wellness:** Job Burnout, Financial Anxiety, Fitness & Diet.
    *   🌸 **Women & Girls:** Period Care, Mood Swings, Work-Life Balance.
    *   👴 **Elderly & Seniors:** Checkups Guide, Memory Drills, Social Isolation.
*   **Right Column (Chat Companion):** Responsive chat container with built-in **📜 Chat History Modal** overlay and audio playback controls. Automatically stores past chat logs in `localStorage` (`sahaay_chat_history`), enabling users to review, reload, or clear previous recovery sessions.

### 4. Twilio & Direct WhatsApp Emergency Gateway (`AlertModal.jsx` / `/api/twilio`)
*   **Direct Twilio Dispatch (Zero Friction):** If guardian details have been added, clicking `📲 WhatsApp Alert` or `🚨 Send Report` instantly curates the chat analysis and sends the WhatsApp message via Twilio API (`/api/twilio`) directly to the added recipient with no extra steps.
*   **Prompt to Add Details:** If guardian details are not yet added, the app automatically opens the modal setup form for the user to configure their guardian's name and WhatsApp number.
*   **E.164 Number Verification:** Strict regex validation of input phone numbers on submit (requires `+` and country prefixes, e.g., `+919876543210`).
*   **Fail-Safe Redirect:** If Twilio server keys are absent, dynamically alerts the user and opens a pre-formatted **`wa.me`** browser link.

### 5. Gemini Guardrail Check (`route.js`)
*   System prompt contains clinical safety filters intercepting unrelated requests (like coding, trivia, cooking recipes) and redirects the conversation back to recovery.

---

## 🛠️ Testing & Verification

### 1. Unit Tests (Vitest)
Unit tests verify JSON prompt parsers and safety endpoints:
```bash
✓ src/__tests__/gemini.test.js (3 tests)
Test Files  1 passed (1)
     Tests  3 passed (3)
```

### 2. Next.js Compile Verification
Production build compiles successfully with **0 errors**:
```bash
▲ Next.js 16.2.11 (Turbopack)
✓ Compiled successfully in 2.2s
```
