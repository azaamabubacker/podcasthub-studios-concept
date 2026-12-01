import { LOCATIONS, STUDIOS, type Studio } from '@/lib/studios';

// A simple RULE-BASED assistant (no AI API yet).
// It reads keywords in the question and answers from our real data.
// In production, getReply() would call an LLM API instead, with the same UI.

export type Reply = {
  text: string;
  studios?: Studio[];
  link?: { label: string; href: string };
};

const WHATSAPP = 'https://wa.me/971521342699';
const BOOKING = 'https://booking.podcasthub.ae';

const NUMBER_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 };

// Finds "3 people", "two guests", "solo", "just me"...
function findGuestCount(text: string): number | null {
  if (/\b(solo|alone|just me|myself|monologue)\b/.test(text)) return 1;
  const match = text.match(/\b(\d+|one|two|three|four|five)\s*(people|person|guests?|ppl|of us|hosts?)\b/);
  if (!match) return null;
  return NUMBER_WORDS[match[1]] ?? Number(match[1]);
}

export function getReply(question: string): Reply {
  const text = question.toLowerCase();

  // 1. Set recommendation by number of guests
  const guests = findGuestCount(text);
  if (guests !== null) {
    const matches = STUDIOS.filter((s) => s.maxGuests >= guests).sort((a, b) => a.maxGuests - b.maxGuests);
    if (matches.length === 0) {
      return {
        text: `Our sets fit up to 5 people. For ${guests}, our team can plan a custom setup or an on-location shoot.`,
        link: { label: 'Ask on WhatsApp', href: WHATSAPP },
      };
    }
    return {
      text: `For ${guests === 1 ? 'a solo recording' : `${guests} people`}, these sets are a great fit:`,
      studios: matches.slice(0, 3),
    };
  }

  // 2. Price
  if (/\b(price|prices|cost|how much|aed|rate|cheap|bundle|package)\b/.test(text)) {
    return {
      text:
        'A recording session is AED 440, including the studio, 3 cinema cameras, broadcast mics, lighting and an operator. ' +
        'With a full edit it is AED 790, and the Signature package (edit, trailer and thumbnail) is AED 1,740. ' +
        'Bundles bring a session down to AED 352. The price is the same at every location.',
      link: { label: 'Book a session', href: BOOKING },
    };
  }

  // 3. Locations, parking, metro
  if (/\b(where|location|locations|address|parking|metro|directions|difc|media city|szr)\b/.test(text)) {
    return {
      text:
        `We have 3 locations: ${LOCATIONS['s-tower'].name} in ${LOCATIONS['s-tower'].area} (free valet parking), ` +
        `${LOCATIONS['sky-tower'].name} in ${LOCATIONS['sky-tower'].area} (paid parking nearby, by Financial Centre Metro) ` +
        `and ${LOCATIONS['studio-republik'].name} on ${LOCATIONS['studio-republik'].area}, Exit 41 (free basement parking).`,
      link: { label: 'Locations & directions', href: 'https://podcasthub.ae/location' },
    };
  }

  // 4. Opening hours
  if (/\b(hours|open|opening|timing|timings|close|closed|sunday|when)\b/.test(text)) {
    return {
      text:
        'S Tower is open Monday to Saturday, 10 AM to 10 PM. Sky Tower and Studio Republik are open Monday to Saturday, 11 AM to 8 PM. All studios are closed on Sunday.',
    };
  }

  // 5. Editing and post-production
  if (/\b(edit|editing|trailer|reel|reels|thumbnail|subtitle|subtitles|post)\b/.test(text)) {
    return {
      text:
        'Post-production add-ons: episode edit AED 350, Signature Trailer AED 750, Cinematic Trailer AED 2,500, reels from AED 150, thumbnail AED 200 and subtitles AED 400.',
      link: { label: 'See all services', href: 'https://podcasthub.ae/services' },
    };
  }

  // 6. Booking
  if (/\b(book|booking|reserve|available|availability|slot)\b/.test(text)) {
    return {
      text: 'You can see live availability and book online in a few minutes.',
      link: { label: 'Open booking', href: BOOKING },
    };
  }

  // 7. Greeting
  if (/\b(hi|hello|hey|salam|marhaba)\b/.test(text)) {
    return { text: 'Hi! 👋 Ask me about our sets, prices, locations or opening hours.' };
  }

  // Fallback
  return {
    text: "I'm a demo assistant, so I don't know that one yet. Our team can help you on WhatsApp.",
    link: { label: 'Chat on WhatsApp', href: WHATSAPP },
  };
}

export const SUGGESTIONS = [
  'Which set fits 3 people?',
  'How much does it cost?',
  'Where are you located?',
  'What are your opening hours?',
];
