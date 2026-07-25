# Sahaay AI — The Winning Pitch (Submission Guide)

Sahaay AI is an AI-native, zero-typing recovery and prevention platform designed to support individuals navigating substance use disorders and their caregivers when cognitive load is highest.

---

## 💡 The Problem
During cravings, panic, or relapse warning signs, typing text messages or seeking crisis numbers imposes a heavy cognitive load. Caregivers face similar friction—scrambling to find "what to say" or "how to de-escalate" without worsening the situation.

---

## 🌟 The Sahaay AI Solution
Sahaay AI leverages browser-native multi-modal sensors and **Gemini 2.5 Flash** to provide instant, zero-typing interventions.

### Key Features (The "Wow" Demos):
1.  **Zero-Typing Inputs:** Users flag their emotional/craving state in a single click.
2.  **Voice-Activated Triggers (Speech Recognition):** Speaking phrases like *"I don't feel safe"* or *"I have a craving"* automatically launches a structured AI intervention loop.
3.  **Adaptive AI-Generated Scripts:** Generates personalized messages to trusted contacts. Users can shift tones (*Gentle, Direct, Brief, Urgent*) in real-time.
4.  **Text-to-Speech Playback (TTS):** The app reads the script aloud with a single tap, offering sensory comfort and helping the user review it before sending.
5.  **Voice Journaling:** Allows users to record voice notes that translate to text in real-time.
6.  **Calming Breathing SVG Visualizer:** A circular pulsing guide designed to regulate physical distress.
7.  **Caregiver AI Coach:** Ingests scenarios and outputs dialogs (*"What to Say"* vs. *"What to Avoid"*), de-escalation tips, and crisis decision trees.

---

## 🛠️ The Engineering Architecture (Aligning with Evaluation Criteria)

Sahaay AI is built as a production-grade, secure, and highly optimized fullstack **Next.js App Router** project with **Tailwind CSS**.

### 1. Zero Mock Data
Every intervention, caregiver advice card, and educational summary is generated in real-time by a live **Gemini 2.5 Flash API** payload. It customizes advice on-the-fly based on the user's logged triggers.

### 2. Strict Security Model
No client-side key exposure. All interactions flow through a secure serverless proxy:
*   `POST /api/gemini/`: Communicates with Gemini server-side, reading keys from `.env.local` securely.

### 3. Lightweight & Efficient (< 10MB)
By relying on native browser APIs for Speech Synthesis, Speech Recognition, and SVG animations, we installed **zero external dependencies** outside of Next.js and Tailwind. The source footprint is less than 60KB (excluding `node_modules` via `.gitignore`).

### 4. Hydration Mismatch Resolution
Implemented a defer-mounted React client pattern to prevent hydration issues between Next.js SSR and local client states (like reading `localStorage` configurations).

### 5. Accessibility (a11y)
Designed with a calming HSL dark-mode theme, high color contrast, semantic markup, focus rings, keyboard tab navigation, and clear ARIA descriptions.

### 6. Automated Testing Check
Includes a **Vitest unit test suite** that validates the API response parser, ensuring safety fallbacks are triggered if the AI returns malformed data:
```bash
✓ src/__tests__/gemini.test.js (3 tests)
Test Files  1 passed (1)
     Tests  3 passed (3)
```

---

## 🎯 Pitch Summary for Evaluators
*"Most recovery apps require search and text entry, which fails in moments of crisis. Sahaay AI represents a paradigm shift—an AI-native companion that acts as a bridge between crisis and safety. It uses voice recognition, speech synthesis, and real-time generative coaching to provide an accessible, secure, and production-grade tool for families when they need it most."*
