import { NextResponse } from "next/server";

const ALLOWED_ACTIONS = new Set(["intervention", "regenerateScript", "caregiverCoach", "summarizeResource", "curateReport", "chatCompanion"]);
const MAX_FIELD_LENGTH = 1_500;

function text(value, fallback = "Not specified") {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, MAX_FIELD_LENGTH) || fallback;
}

export function validateRequest(body) {
  if (!body || typeof body !== "object" || !ALLOWED_ACTIONS.has(body.action)) return null;
  const payload = body.payload && typeof body.payload === "object" ? body.payload : {};
  return {
    action: body.action,
    payload: Object.fromEntries(Object.entries(payload).map(([key, value]) => [key, text(value)])),
  };
}

export function parseModelResponse(rawText) {
  const parsed = JSON.parse(rawText.trim());
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("The AI response was not a JSON object.");
  }
  return parsed;
}

export async function POST(request) {
  try {
    const validated = validateRequest(await request.json());
    if (!validated) {
      return NextResponse.json({ error: "Provide a supported action and payload." }, { status: 400 });
    }
    const { action, payload } = validated;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "The AI support service is unavailable. Please use the immediate support actions below." },
        { status: 503 }
      );
    }

    const model = "gemini-2.5-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    let prompt = "";

    if (action === "intervention") {
      // Zero-typing intervention and script generation
      prompt = `You are a compassionate, expert AI recovery companion supporting someone in recovery from substance use disorder.
The user is experiencing a high-stress crisis state: "${payload.state}".
User profile/safety plan:
- Coping preferences: ${payload.copingActivities || "Not specified"}
- Known triggers: ${payload.triggers || "Not specified"}
- Tone preference: ${payload.tone || "gentle"}

Provide immediate, low-cognitive-load support. Return a strictly formatted JSON response containing calming text and a custom communication script.
Do not include any explanation outside the JSON object.

Format the output strictly as a JSON object:
{
  "calmingPhrase": "A single brief, soothing, non-judgmental sentence tailored to this state.",
  "groundingInstruction": "A simple one-sentence sensory action (e.g., 'Touch something cold or count 3 blue objects around you').",
  "copingPlan": [
    "Step 1 (very short, max 6 words)",
    "Step 2 (very short, max 6 words)",
    "Step 3 (very short, max 6 words)"
  ],
  "emergencyScript": "A pre-written text message they can copy/send to their caregiver or sponsor (e.g., 'Hey ${payload.supporterName || "Maya"}, I am having a strong craving and need support. Please call me.'). Tailor this to their selected tone: ${payload.tone}."
}`;
    } else if (action === "regenerateScript") {
      // Regenerate script in a specific tone
      prompt = `You are an AI recovery support companion.
Create a text message (emergency script) to send to a supporter (${payload.supporterName || "trusted contact"}) during a craving or crisis.
The user is experiencing: "${payload.state}".
The requested tone is: "${payload.tone}" (options: direct, gentle, brief, urgent).

Return a strictly formatted JSON response. Do not write text outside of the JSON object.
Format:
{
  "script": "The text message in the exact requested tone."
}`;
    } else if (action === "caregiverCoach") {
      // Caregiver "what to say" and de-escalation tips
      prompt = `You are an expert family support coach specializing in substance use disorder recovery.
A caregiver is seeking guidance for this situation: "${payload.situation}".
Provide immediate de-escalation coaching, dialogue scripts, and things to avoid.

Return a strictly formatted JSON response. Do not write text outside of the JSON object.
Format:
{
  "whatToSay": [
    "Concrete phrase 1: Compassionate and non-confrontational",
    "Concrete phrase 2: Supportive, setting a gentle boundary",
    "Concrete phrase 3: Inviting connection"
  ],
  "whatToAvoid": [
    "Avoid trigger phrase 1 (explain why briefly)",
    "Avoid trigger action 2 (explain why briefly)"
  ],
  "safetySteps": [
    "Action step 1 (de-escalation focus)",
    "Action step 2 (safety/boundaries focus)"
  ]
}`;
    } else if (action === "summarizeResource") {
      // Summarize educational resource dynamically based on user state
      prompt = `You are a helpful AI recovery guide.
The user is asking about the educational resource: "${payload.title}".
Context of the resource: "${payload.content}".
The user's current situation is: "${payload.userState || "Seeking knowledge"}".

Summarize this resource in simple, compassionate language. Explain why it is directly relevant to their current situation. Keep it brief.

Return a strictly formatted JSON response. Do not write text outside of the JSON object.
Format:
{
  "summary": "A 2-3 sentence clear summary of the resource.",
  "relevance": "A 1-2 sentence explanation of why this matters to them right now."
}`;
    } else if (action === "curateReport") {
      prompt = `You are a clinical AI safety assistant helping someone in recovery.
The user dictated this voice message: "${payload.transcript}".
Assess their risk level and curate a structured safety report to send to their contact.

Format the output strictly as a JSON object:
{
  "riskLevel": "Low" | "Medium" | "High" | "Critical",
  "summary": "Brief 1-sentence description of their current state.",
  "keyNeeds": [
    "Need 1",
    "Need 2"
  ],
  "formattedText": "Write a message for WhatsApp (including emojis and clean formatting) to send to their supporter ${payload.supporterName || "trusted contact"}. It should summarize their state, risk level, and ask for support."
}`;
    } else if (action === "chatCompanion") {
      prompt = `You are a warm, clinical-expert AI recovery companion.
The user is navigating substance use recovery, wellness, and mental/physical health.
User safety profile:
- Triggers: ${payload.triggers || "Not specified"}
- Coping activities: ${payload.copingActivities || "Not specified"}
- Supporter: ${payload.supporterName || "trusted contact"}

Conversation history:
${payload.history || "No previous history"}

User message: "${payload.text}"

Respond with these strict rules:
1. GUARDRAIL: If the user's message is completely unrelated to recovery, wellness, health, stress, or emotional support (e.g., asking for programming help, general knowledge trivia, recipe instructions, or mathematical calculations), you MUST refuse to answer general queries and guide them back to health, recovery, or grounding support.
   Example refusal response: "I am here to support you with wellness, recovery, and stress management. Let's focus on how you are feeling or practice a calming grounding exercise."
   If the language is Telugu, write this refusal in Telugu script.
2. Avoid judgment or diagnosing.
3. Keep the reply very short (max 2 sentences).
4. Suggest grounding, urge-surfing, or connecting with their supporter if they mention triggers or cravings.
5. Ask EXACTLY ONE simple, open-ended question at the end to keep the flow manageable.
6. You must respond strictly in the preferred language: ${payload.language || "english"}.
   - If language is "telugu", write the reply in Telugu script (e.g., "మీరు ఎలా ఉన్నారు?").

Format the output strictly as a JSON object:
{
  "reply": "The response text."
}`;
    } else {
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      }),
    });

    if (!response.ok) {
      console.error("Gemini API returned an error", response.status);
      return NextResponse.json(
        { error: "AI support could not be generated right now. Please try again or contact your supporter." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json(
        { error: "Invalid API response structure." },
        { status: 500 }
      );
    }

    const parsedData = parseModelResponse(rawText);
    return NextResponse.json(parsedData);
  } catch (error) {
    console.error("API Route Error:", error);
    return NextResponse.json(
      { error: "We could not process that request. Please try again." },
      { status: 500 }
    );
  }
}
