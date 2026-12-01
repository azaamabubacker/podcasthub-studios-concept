// Where their photos and videos are stored (public Supabase storage)
const BASE = 'https://rzquckrxhsmgpddzokzj.supabase.co/storage/v1';

// Helpers that build the full URLs
const video = (path: string) => `${BASE}/object/public/setup-videos/${path}`;
// "render" = Supabase resizes the image for us, so it's smaller and faster
const image = (path: string) =>
  `${BASE}/render/image/public/setup-images/${path}?width=1280&height=720&quality=80&resize=cover`;
const bookingLink = (id: string) => `https://booking.podcasthub.ae/set?setup=${id}`;

export type LocationId = 's-tower' | 'sky-tower' | 'studio-republik';

export type Studio = {
  id: string;
  name: string;
  location: LocationId;
  mood: string; // e.g. "Bright & Cinematic"
  description: string;
  tags: string[];
  maxGuests: number;
  video: string;
  poster: string; // photo shown before the video plays
  photos: string[];
  bookingUrl: string;
};

export const LOCATIONS: Record<LocationId, { name: string; area: string }> = {
  's-tower': { name: 'S Tower', area: 'Dubai Media City' },
  'sky-tower': { name: 'Sky Tower', area: 'DIFC' },
  'studio-republik': { name: 'Studio Republik', area: 'Sheikh Zayed Road' },
};

export const STUDIOS: Studio[] = [
  {
    id: 'view',
    name: 'View',
    location: 's-tower',
    mood: 'Bright & Cinematic',
    description:
      'Our flagship setup. A skyline-framed serene set built for intimate, personal conversations with natural light and an unobstructed view over Dubai Media City.',
    tags: ['Skyline View', 'Natural Light', 'Multi-Cam'],
    maxGuests: 2,
    video: video('view-loop-720.mp4'),
    poster: image('view-1.jpg'),
    photos: [image('view-1.jpg'), image('view-3.jpg')],
    bookingUrl: bookingLink('0965e593-9c90-47da-be65-a3e1a05235f0'),
  },
  {
    id: 'aura',
    name: 'Aura',
    location: 's-tower',
    mood: 'Golden & Cinematic',
    description:
      'A warm, sophisticated lounge anchored by a sculptural backlit ring on a stone feature wall. Designed for panels, in-depth interviews, and brand storytelling.',
    tags: ['Statement Lighting', 'Multi-Cam', 'Broadcast Audio'],
    maxGuests: 5,
    video: video('1778708788407491000-NDYwMg.mp4'),
    poster: image('1778708792093314000-NDYwMg.jpg'),
    photos: [image('1778708792093314000-NDYwMg.jpg'), image('1778708795058734000-NDYwMg.jpg')],
    bookingUrl: bookingLink('3559ca3d-5e5d-41d9-afc7-00ebfcc39c35'),
  },
  {
    id: 'delegate',
    name: 'Delegate',
    location: 's-tower',
    mood: 'Corporate & Premium',
    description:
      'An executive boardroom with four-seat capacity and an individual mic on every chair. Ideal for leadership discussions, panel interviews, and corporate roundtables.',
    tags: ['4-Seat Boardroom', 'Pro Mics', 'Cinematic Audio'],
    maxGuests: 4,
    video: video('1778709826335939000-MTU3ND.mp4'),
    poster: image('1778709827972718000-MTU3ND.jpg'),
    photos: [image('1778709827972718000-MTU3ND.jpg'), image('1778709829616871000-MTU3ND.jpg')],
    bookingUrl: bookingLink('8031e34a-4779-4e15-8e54-a45126d11bc6'),
  },
  {
    id: 'amber',
    name: 'Amber',
    location: 's-tower',
    mood: 'Warm & Editorial',
    description:
      'A golden-toned intimate setting with twin armchairs and articulated task lighting. Made for two-person conversations, founder portraits, and longform storytelling.',
    tags: ['Twin-Camera', 'Warm Lighting', 'Pro Audio'],
    maxGuests: 2,
    video: video('1778785992-amber-video.mp4'),
    poster: image('1778785992-amber-1.jpg'),
    photos: [image('1778785992-amber-1.jpg'), image('1778785992-amber-3.jpg')],
    bookingUrl: bookingLink('00ee5ef6-fb8b-49d4-84a0-0a656b9e5228'),
  },
  {
    id: 'inner-space',
    name: 'Inner Space',
    location: 's-tower',
    mood: 'Solo & Focused',
    description:
      'A monologue-style solo studio with a single executive seat, pro broadcast mic, and warm walnut backdrop. Built for thought-leadership, voiceover, and solo content.',
    tags: ['Solo Seat', 'Pro Mic', 'Editorial'],
    maxGuests: 1,
    video: video('1778785992-inner-video.mp4'),
    poster: image('1778785992-inner-1.jpg'),
    photos: [image('1778785992-inner-1.jpg'), image('1778785992-inner-3.jpg')],
    bookingUrl: bookingLink('c957669c-955f-4b11-95aa-eac5d606246b'),
  },
  {
    id: 'dunkin',
    name: 'PodcastHub x Dunkin',
    location: 'sky-tower',
    mood: 'Partnership Studio',
    description:
      "Our partnership studio at Sky Tower in DIFC, right by Financial Centre Metro, for conversations in the heart of Dubai's business district.",
    tags: ['DIFC', 'Metro Access', 'Pro Audio'],
    maxGuests: 2,
    video: video('1778709837065257000-MTU3ND.mp4'),
    poster: image('1778709839114848000-MTU3ND.jpg'),
    photos: [image('1778709839114848000-MTU3ND.jpg'), image('1778709841125303000-MTU3ND.jpg')],
    bookingUrl: bookingLink('9a22b5fe-f6f8-4cd0-a4e2-29dd8474f186'),
  },
  {
    id: 'the-lounge',
    name: 'The Lounge',
    location: 'studio-republik',
    mood: 'Soft & Conversational',
    description:
      'Two white bouclé armchairs against a black console with warm under-lit shelving. Designed for unhurried conversations: founder chats, guest interviews, and long-form episodes.',
    tags: ['Twin Armchairs', 'Warm Under-Lighting', 'Pro Audio'],
    maxGuests: 2,
    video: video('studio-republik/the-lounge/loop.mp4'),
    poster: image('studio-republik/the-lounge/01.jpg'),
    photos: [image('studio-republik/the-lounge/01.jpg'), image('studio-republik/the-lounge/03.jpg')],
    bookingUrl: bookingLink('b0ef5b8d-8ee2-433c-aa4b-41b36212850a'),
  },
  {
    id: 'the-boardroom',
    name: 'The Boardroom',
    location: 'studio-republik',
    mood: 'Executive & Composed',
    description:
      'Two cream leather executive chairs across a walnut table, framed by dark acoustic panelling. Made for leadership two-handers, investor conversations, and corporate interviews.',
    tags: ['2-Seat Table', 'Dual Boom Mics', 'Acoustic Panels'],
    maxGuests: 2,
    video: video('studio-republik/the-boardroom/loop.mp4'),
    poster: image('studio-republik/the-boardroom/01.jpg'),
    photos: [image('studio-republik/the-boardroom/01.jpg'), image('studio-republik/the-boardroom/03.jpg')],
    bookingUrl: bookingLink('ce5abca3-18f3-4be0-a2b1-7cdc22ecc7cb'),
  },
  {
    id: 'the-study',
    name: 'The Study',
    location: 'studio-republik',
    mood: 'Literary & Intimate',
    description:
      'A cognac tufted leather wing chair beneath a warm floor lamp, backed by a styled bookshelf. Built for one voice: monologues, audiobook-style reads, and solo episodes.',
    tags: ['Solo Seat', 'Styled Bookshelf', 'Pro Mic'],
    maxGuests: 1,
    video: video('studio-republik/the-study/loop.mp4'),
    poster: image('studio-republik/the-study/01.jpg'),
    photos: [image('studio-republik/the-study/01.jpg'), image('studio-republik/the-study/03.jpg')],
    bookingUrl: bookingLink('6ad0f71b-3f42-4901-80e6-a4c3b8363c2f'),
  },
];

/* ---------- Use cases ("what are you recording?") ---------- */

export type UseCase = 'interview' | 'solo' | 'panel' | 'corporate';

export const USE_CASE_LABELS: Record<UseCase, string> = {
  interview: 'Interview',
  solo: 'Solo',
  panel: 'Panel',
  corporate: 'Corporate',
};

export const USE_CASE_IDS = Object.keys(USE_CASE_LABELS) as UseCase[];

// Based on each set's description on podcasthub.ae
const USE_CASES_BY_STUDIO: Record<string, UseCase[]> = {
  view: ['interview', 'solo'],
  aura: ['panel', 'interview'],
  delegate: ['corporate', 'panel'],
  amber: ['interview'],
  'inner-space': ['solo'],
  dunkin: ['interview'],
  'the-lounge': ['interview'],
  'the-boardroom': ['corporate', 'interview'],
  'the-study': ['solo'],
};

export const getUseCases = (studioId: string): UseCase[] => USE_CASES_BY_STUDIO[studioId] ?? [];

export const SESSION_PRICE = 440;
export const WHATSAPP_NUMBER = '971521342699';
export const whatsappLink = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
