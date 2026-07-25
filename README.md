# Sahaay AI - GenAI Recovery & Prevention Platform

Sahaay AI is a premium, GenAI-powered recovery and wellness companion designed to support individuals navigating stress and recovery.

### Features
1. **Welcome Screen:** Starts with a wave-animated floating welcome screen that transitions automatically after 3 seconds.
2. **Onboarding Name Entry:** Features a personalized name onboarding step before mode selection to create a warmer, tailored check-in dialogue.
3. **Flexible Interventions:** Users choose between `💬 Chat` and `🎙️ Speak` options to communicate using text or native speech-to-text input.
4. **Voice playback controls:** Features built-in Play, Pause, Resume, and Stop controls mapped locally next to all AI response bubbles.
5. **Split-Pane Dashboard:** A responsive layout separating 12 demographic-specific stressors (Men, Women, Youth, Elderly) in a clean 2-column grid.
6. **Zero-Typing Coping Triggers:** Tapping any stress category instantly injects specialized coping queries into the active chat companion.
7. **Monochrome Themes:** Premium B&W Theme with independent header dropdown toggles for Light/Dark modes and Languages.
8. **WhatsApp Supporter Alert:** Urgent alerts (`📲 WhatsApp Alert`) immediately compile chat logs into an AI safety report and send them to guardians via Twilio WhatsApp API.
9. **Localization Dictionary:** All user-facing strings are decoupled into a localized dictionary for English and Telugu, with strict clinical safety guardrails.

---

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
