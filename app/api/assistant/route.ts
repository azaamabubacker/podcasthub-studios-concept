import { NextResponse } from 'next/server';
import { getReply } from '@/lib/assistant';
import { LOCATIONS, SESSION_PRICE, STUDIOS, getUseCases } from '@/lib/studios';

// POST /api/assistant  { message, history }
// - With ANTHROPIC_API_KEY set: a real LLM answers, using ONLY PodcastHub's data (a simple RAG pattern)
// - Without a key (or if the API fails): the rule-based demo answers
// The UI doesn't change either way.

type ChatTurn = { role: 'user' | 'assistant'; text: string };

export type AssistantResponse = {
  text: string;
  studioIds?: string[];
  link?: { label: string; href: string };
  source: 'llm' | 'rules';
};

const BOOKING = 'https://booking.podcasthub.ae';

const SYSTEM_PROMPT = `You are the friendly booking assistant for PodcastHub, a podcast studio in Dubai.
Answer ONLY with the facts below. If something isn't covered, say you're not sure and suggest WhatsApp (+971 52 134 2699).
Keep answers under 80 words. Reply in the user's language (English or Arabic).
When you recommend sets, use their exact names. Never invent prices, availability or discounts.

PRICING (same at every location)
- Recording session: AED ${SESSION_PRICE} (studio, 3 Sony FX3 cinema cameras, broadcast mics, lighting, operator; raw footage after the session)
- Recording + standard edit: AED 790 per episode (3-5 business days)
- Signature package (recording, edit, Signature Trailer, thumbnail): AED 1,740 per episode
- Bundles: 5 sessions 10% off (AED 396 each), 10 sessions 15% off (AED 374), 20 sessions 20% off (AED 352)
- Add-ons: episode edit AED 350, Signature Trailer AED 750, Cinematic Trailer AED 2,500, Advanced Reel AED 150 (3 for 450), Signature Reel AED 400 (3 for 1,200), subtitles AED 400, thumbnail AED 200, teleprompter AED 100

LOCATIONS AND HOURS (closed on Sunday)
- S Tower, Dubai Media City: Mon-Sat 10 AM-10 PM, free valet parking, near Dubai Internet City Metro
- Sky Tower, DIFC (PodcastHub x Dunkin): Mon-Sat 11 AM-8 PM, paid parking nearby, near Financial Centre Metro
- Studio Republik, Sheikh Zayed Road Exit 41: Mon-Sat 11 AM-8 PM, free basement parking
- Free 20-minute studio tours, no commitment

SETS
${STUDIOS.map(
  (s) =>
    `- ${s.name} (${LOCATIONS[s.location].name}): ${s.mood}; up to ${s.maxGuests} guest(s); best for ${getUseCases(s.id).join(', ')}. ${s.description}`,
).join('\n')}

Booking: ${BOOKING}`;

function fromRules(message: string): AssistantResponse {
  const reply = getReply(message);
  return { text: reply.text, studioIds: reply.studios?.map((s) => s.id), link: reply.link, source: 'rules' };
}

// Find set names the AI mentioned, to show them as cards (case-sensitive: "View" the set, not "view")
function mentionedStudios(text: string): string[] {
  return STUDIOS.filter((s) => new RegExp(`\\b${s.name}\\b`).test(text))
    .slice(0, 3)
    .map((s) => s.id);
}

export async function POST(request: Request) {
  let body: { message?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Validate input: never trust the client
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
  if (!message) return NextResponse.json({ error: 'Message is required' }, { status: 400 });

  const history: ChatTurn[] = Array.isArray(body.history)
    ? (body.history as ChatTurn[])
        .filter((t) => (t?.role === 'user' || t?.role === 'assistant') && typeof t.text === 'string')
        .slice(-6)
    : [];
  // The API requires the conversation to start with a user message
  while (history[0]?.role === 'assistant') history.shift();

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return NextResponse.json(fromRules(message));

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.ASSISTANT_MODEL ?? 'claude-haiku-5-5',
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: [
          ...history.map((t) => ({ role: t.role, content: t.text.slice(0, 1000) })),
          { role: 'user', content: message },
        ],
      }),
    });
    if (!response.ok) throw new Error(`API error ${response.status}`);

    const data = (await response.json()) as { content?: { type: string; text?: string }[] };
    const text = data.content?.find((block) => block.type === 'text')?.text?.trim();
    if (!text) throw new Error('Empty response');

    const studioIds = mentionedStudios(text);
    return NextResponse.json({
      text,
      studioIds,
      link: studioIds.length === 0 ? { label: 'Open booking', href: BOOKING } : undefined,
      source: 'llm',
    } satisfies AssistantResponse);
  } catch (error) {
    console.error('[assistant] falling back to rules:', error);
    return NextResponse.json(fromRules(message)); // the user still gets an answer
  }
}
