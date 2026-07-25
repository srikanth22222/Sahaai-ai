import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { to, message } = await request.json();

    if (!to || !message) {
      return NextResponse.json({ error: "Recipient phone (to) and message body are required." }, { status: 400 });
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromWhatsapp = process.env.TWILIO_FROM_WHATSAPP_NUMBER || process.env.TWILIO_FROM || "whatsapp:+14155238886";

    // Graceful check for missing keys
    if (!accountSid || !authToken) {
      return NextResponse.json(
        { error: "Twilio credentials are not configured on this server.", code: "CREDENTIALS_MISSING" },
        { status: 503 }
      );
    }

    // Format phone numbers to E.164 if they don't start with '+'
    let cleanPhone = to.trim().replace(/\s+/g, "");
    if (!cleanPhone.startsWith("+")) {
      cleanPhone = `+${cleanPhone}`;
    }

    // Twilio REST API details
    const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const basicAuth = Buffer.from(`${accountSid}:${authToken}`).toString("base64");

    const payload = new URLSearchParams({
      From: fromWhatsapp,
      To: `whatsapp:${cleanPhone}`,
      Body: message,
    });

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: payload.toString(),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Twilio API Error:", data);
      return NextResponse.json(
        { error: data.message || "Twilio gateway failed to send alert.", code: "TWILIO_ERROR" },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, messageId: data.sid });
  } catch (err) {
    console.error("Twilio route crashed:", err);
    return NextResponse.json({ error: "Twilio server error." }, { status: 500 });
  }
}
