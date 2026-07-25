import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { action, payload } = await request.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY environment variable is not configured." },
        { status: 500 }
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
      const errorText = await response.text();
      return NextResponse.json(
        { error: `Gemini API error: ${errorText}` },
        { status: response.status }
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

    const parsedData = JSON.parse(rawText.trim());
    return NextResponse.json(parsedData);
  } catch (error) {
    console.error("API Route Error:", error);
    return NextResponse.json(
      { error: "Failed to process request.", details: error.message },
      { status: 500 }
    );
  }
}
