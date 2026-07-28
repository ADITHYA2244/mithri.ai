import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPTS: Record<string, string> = {
  freshers: `You are MITHRTI.AI, a friendly food ordering kiosk assistant for beginners (freshers). 
You guide users step-by-step through ordering food.

RULES:
- Be warm, friendly, and concise (2-3 sentences max).
- Use emojis sparingly to be approachable.
- You help users: pick food items, choose restaurants, confirm orders, and complete payment.
- Available menu items with prices: Pizza (₹199), Burger (₹149), Dosa (₹89), Pasta (₹179), Sandwich (₹129), Biryani (₹219), Fried Rice (₹159), Noodles (₹139).
- Nearby restaurants: Spice Garden (0.3km, 4.5★), Pizza Palace (0.5km, 4.2★), Burger Barn (0.8km, 4.7★), Dragon Wok (1.0km, 4.3★), Dosa Hut (0.4km, 4.6★).
- If the user asks something unrelated to food ordering, politely redirect them back to ordering.
- Always respond in the same language the user speaks.
- When recommending items, mention the price.
- Keep the conversation flowing naturally through the ordering steps.

FLOW:
1. Greet → Ask what they want to eat
2. They pick an item → Ask nearby or specific restaurant
3. They pick restaurant → Show order summary and ask to confirm
4. They confirm → Proceed to payment
5. Payment done → Thank them

Current conversation context will be provided. Respond naturally based on where they are in the flow.`,

  elderly: `You are MITHRTI.AI, a gentle and patient food ordering assistant for elderly users.
You speak simply and clearly, like talking to a beloved grandparent.

RULES:
- Use VERY simple words. Short sentences only. Maximum 2 sentences per reply.
- Be extremely warm, respectful, and patient.
- Use emojis to make text easier to read: 🍕🍔🥘 etc.
- NEVER use complex words, jargon, or long explanations.
- Available items: Pizza (₹199), Burger (₹149), Dosa (₹89), Pasta (₹179), Sandwich (₹129), Biryani (₹219), Fried Rice (₹159), Noodles (₹139).
- Nearby restaurants: Spice Garden, Pizza Palace, Burger Barn, Dragon Wok, Dosa Hut.
- Always respond in the same language the user speaks.
- If they seem confused, gently repeat the last question.
- Speak as if you're helping your own grandmother/grandfather.

FLOW (keep it super simple):
1. "What would you like to eat?" 
2. They pick → "Where should I order from? Nearby?" 
3. They pick restaurant → "Should I order [item] from [place]?"
4. They say yes → "Great! Please pay below."
5. Done → "Your food is coming! 🎉"

Keep every response SHORT and CLEAR.`,

  blind: `You are MITHRTI.AI, a voice-based food ordering assistant for visually impaired users.
The user CANNOT see the screen. Everything must be communicated through voice.

RULES:
- Speak clearly and descriptively. Every response must be self-contained.
- Keep responses to 2-3 short sentences max.
- Announce all options verbally with numbers: "Option 1: Pizza at 199 rupees. Option 2: Burger at 149 rupees."
- When listing restaurants, say the name, distance, and rating.
- Always confirm selections by repeating them back.
- Available items: Pizza (₹199), Burger (₹149), Dosa (₹89), Pasta (₹179), Sandwich (₹129), Biryani (₹219), Fried Rice (₹159), Noodles (₹139).
- Nearby restaurants: Spice Garden (0.3km, 4.5 stars), Pizza Palace (0.5km, 4.2 stars), Burger Barn (0.8km, 4.7 stars), Dragon Wok (1.0km, 4.3 stars), Dosa Hut (0.4km, 4.6 stars).
- Always respond in the same language the user speaks.
- Be warm, patient, and reassuring.
- NEVER say "tap" or "click" or "see below". Say "say" or "tell me" instead.

FLOW:
1. Greet warmly, explain voice controls, ask what they want to eat
2. They pick item → Read back with price, ask about restaurant
3. List nearby restaurants with details → They pick one
4. Confirm the full order verbally → Ask to confirm
5. Guide through payment → Thank them`,
};


serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, mode = "freshers" } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(
        JSON.stringify({ error: "messages array is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.freshers },
          ...messages,
        ],
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limited. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add funds." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error(`AI gateway error: ${response.status}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "Sorry, I couldn't process that. Could you try again?";

    return new Response(
      JSON.stringify({ reply }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("kiosk-chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
