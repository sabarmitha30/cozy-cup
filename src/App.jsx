import { useState, useEffect, useMemo } from 'react';
import {
  Coffee,
  Sparkles,
  Flame,
  Clock,
  Wallet,
  Heart,
  Plus,
  CheckCircle2,
  X,
  UtensilsCrossed,
  BookOpen,
  ArrowDown,
  Snowflake,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react';

// Leave blank for local demo mode.
// Once AWS API Gateway is ready, add VITE_API_URL in a .env file!
const API_URL = import.meta.env.VITE_API_URL || '';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=80';

// Fallback images when a user posts a new hack from the form
const TYPE_IMAGES = {
  drink:
    'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
  snack:
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
  activity:
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
};

const MOODS = [
  { label: 'Tired', emoji: '😴' },
  { label: 'Stressed', emoji: '😮‍💨' },
  { label: 'Bored', emoji: '🥱' },
  { label: 'Festive', emoji: '🎄' },
  { label: 'Nostalgic', emoji: '✨' },
];
const TIMES = [5, 15, 30, 45];
const BUDGETS = [
  { label: 'Free (₹0)', value: 0 },
  { label: 'Under ₹30', value: 30 },
  { label: 'Under ₹100', value: 100 },
];
const FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Drinks', value: 'drink' },
  { label: 'Snacks', value: 'snack' },
  { label: 'Activities', value: 'activity' },
];

const INITIAL_HACKS = [
  {
    id: '1',
    title: 'Adrak Elaichi Chai + Parle-G',
    type: 'drink',
    costInr: 15,
    prepTime: '6 mins',
    image:
      'https://images.unsplash.com/photo-1584933137985-cbaa60795690?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description:
      'Crush fresh ginger and cardamom into boiling milk. Dip biscuits like it is 2012.',
    steps: [
      'Boil ½ cup water with crushed ginger and 2 cardamom pods for 2 minutes.',
      'Add 1½ tsp tea leaves and sugar to taste; simmer for 1 minute.',
      'Pour in ½ cup milk, let it boil up twice, strain, and serve hot with Parle-G.',
    ],
    upvotes: 34,
  },
  {
    id: '2',
    title: 'Ginger Honey Lemon Tea (No Milk)',
    type: 'drink',
    costInr: 10,
    prepTime: '5 mins',
    image:
      'https://images.unsplash.com/photo-1625574200148-c0954d241f7e?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description:
      'Light, zesty, dairy-free winter tea that soothes your throat and warms you instantly.',
    steps: [
      'Boil 1 cup of water with a small piece of crushed ginger for 2–3 minutes.',
      'Turn off the flame, add ½ tsp black tea leaves (or a green tea bag), and steep for 2 minutes.',
      'Strain into a mug, let it cool slightly, then squeeze in half a lemon and stir in 1 tsp honey.',
    ],
    upvotes: 28,
  },
  {
    id: '3',
    title: 'Spiced Hot Cocoa in a Mug',
    type: 'drink',
    costInr: 25,
    prepTime: '4 mins',
    image:
      'https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=800&q=80',
    description:
      'Velvety hot chocolate with a tiny pinch of cinnamon and sea salt.',
    steps: [
      'Heat 1 cup milk in a saucepan (or microwave for 90 seconds).',
      'Whisk in 1 tbsp cocoa powder, 1 tbsp sugar, and a pinch of cinnamon.',
      'Finish with a tiny pinch of salt to make the chocolate flavor pop.',
    ],
    upvotes: 29,
  },
  {
    id: '4',
    title: 'Haldi Doodh with Honey',
    type: 'drink',
    costInr: 20,
    prepTime: '5 mins',
    image:
      'https://images.unsplash.com/photo-1649749919206-0f156f1dd92a?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Golden comfort milk that warms you up right before bed.',
    steps: [
      'Simmer 1 cup milk with ¼ tsp turmeric and a pinch of black pepper.',
      'Remove from heat and let it cool slightly for 1 minute.',
      'Stir in 1 tsp honey (never boil honey) and sip slowly under a blanket.',
    ],
    upvotes: 21,
  },
  {
    id: '5',
    title: 'Filter Kaapi Froth Hack',
    type: 'drink',
    costInr: 15,
    prepTime: '5 mins',
    image:
      'https://cdn.pixabay.com/photo/2016/11/29/04/31/caffeine-1867326_1280.jpg',
    description:
      'Café-style frothy South Indian coffee using just a jar or bottle.',
    steps: [
      'Mix 1 tsp instant coffee, 1 tsp sugar, and 1 tbsp warm water in a bottle.',
      'Shake vigorously for 20 seconds until thick and foamy.',
      'Pour steaming hot milk into a tumbler and top with your frothy foam.',
    ],
    upvotes: 42,
  },
  {
    id: '6',
    title: 'Cinnamon Butter-Sugar Toast',
    type: 'snack',
    costInr: 10,
    prepTime: '5 mins',
    image:
      'https://plus.unsplash.com/premium_photo-1699128808356-a9f89f159973?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description:
      'Crispy pan-toasted bread glazed with salted butter, sugar, and warm cinnamon.',
    steps: [
      'Spread softened butter generously on both sides of 2 bread slices.',
      'Sprinkle sugar and a light dusting of cinnamon powder on top.',
      'Toast on a low-flame tawa until golden and lightly caramelized.',
    ],
    upvotes: 31,
  },
  {
    id: '8',
    title: 'Cheesy Garlic Bread Tawa Style',
    type: 'snack',
    costInr: 35,
    prepTime: '7 mins',
    image:
      'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?q=80&w=1196&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
    description: 'Crispy bakery-style garlic toast made right on a regular pan.',
    steps: [
      'Mix softened butter with grated garlic and dried oregano.',
      'Spread on bread slices, add a cheese slice or grated cheese.',
      'Cover on a low-flame tawa for 3–4 minutes until melted and crisp.',
    ],
    upvotes: 38,
  },
  {
    id: '9',
    title: 'Warm Banana Elaichi Oats',
    type: 'snack',
    costInr: 25,
    prepTime: '6 mins',
    image:
      'https://cdn.pixabay.com/photo/2026/07/15/12/08/12-08-06-3_1280.jpg',
    description: 'Sweet, creamy porridge that feels like a hug in a bowl.',
    steps: [
      'Cook ½ cup oats in 1 cup milk for 3–4 minutes.',
      'Mash half a ripe banana directly into the warm oats.',
      'Top with sliced banana, crushed elaichi, and a few roasted nuts.',
    ],
    upvotes: 19,
  },
  {
    id: '10',
    title: '10-Min Window Stargaze + Lo-Fi',
    type: 'activity',
    costInr: 0,
    prepTime: '10 mins',
    image:
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80',
    description:
      'Wrap up in a shawl, turn off room lights, and listen to 3 soft songs.',
    steps: [
      'Switch off all harsh overhead lights and leave just a small lamp or phone dim.',
      'Wrap yourself in your warmest blanket by the window or balcony.',
      'Queue 3 instrumental lo-fi tracks and let your mind wander without scrolling.',
    ],
    upvotes: 26,
  },
  {
    id: '11',
    title: '3-Line Winter Gratitude Journal',
    type: 'activity',
    costInr: 0,
    prepTime: '5 mins',
    image:
      'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=80',
    description:
      'Unwind your brain by writing just three tiny good moments from today.',
    steps: [
      'Grab any notebook and pen (no phone screens allowed).',
      'Write: 1 thing that made you smile, 1 warm moment, and 1 thing you look forward to.',
      'Close the notebook and take 3 slow, deep breaths.',
    ],
    upvotes: 18,
  },
  {
    id: '12',
    title: 'Nostalgic Playlist Time Machine',
    type: 'activity',
    costInr: 0,
    prepTime: '20 mins',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    description:
      'Revisit the exact songs you loved in school and smile at how far you have come.',
    steps: [
      'Open your music app and search for 5 songs from your favourite school year.',
      'Listen without skipping—notice the memories each track brings back.',
      'Send one song link to an old friend with a short "remember this?" message.',
    ],
    upvotes: 33,
  },
  {
    id: '13',
    title: 'Candlelit Shadow Doodle Session',
    type: 'activity',
    costInr: 0,
    prepTime: '15 mins',
    image:
      'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=800&q=80',
    description:
      'Zero skill required—just draw snowflakes, cups, or messy shapes in warm light.',
    steps: [
      'Set a single small candle or warm desk lamp beside a blank sheet of paper.',
      'Draw whatever comes to mind—doodles, patterns, or your dream cozy room.',
      'Keep the page tucked inside your favourite book as a winter bookmark.',
    ],
    upvotes: 22,
  },
];

// Smart matching engine that scores items by mood, time, budget, and ingredients
function matchCozyMoment(hacks, { mood, time, budget, items }) {
  const keywords = items
    .toLowerCase()
    .split(/[,\s]+/)
    .map((k) => k.trim())
    .filter((k) => k.length >= 3);

  const moodHints = {
    Tired: ['chai', 'kaapi', 'doodh', 'oats', 'stargaze', 'tea'],
    Stressed: ['lemon', 'haldi', 'gratitude', 'stargaze', 'cocoa', 'chai'],
    Bored: ['garlic', 'cinnamon', 'doodle', 'playlist', 'kaapi'],
    Festive: ['cocoa', 'cinnamon', 'garlic', 'playlist', 'doodle'],
    Nostalgic: ['chai', 'parle', 'playlist', 'toast', 'gratitude'],
  };

  const vibeLines = {
    Tired: 'Take a quiet breath—low-effort warmth is on the way.',
    Stressed:
      'Unclench your shoulders. This combo keeps things simple and soothing.',
    Bored: 'A little crunch, a little warmth, and something fun to unwind with.',
    Festive: 'Winter evenings were made for cozy flavours without the café bill.',
    Nostalgic: 'Simple comforts that feel like a warm evening from years ago.',
  };

  const parseMins = (str = '5 mins') => {
    const match = str.match(/\d+/);
    return match ? Number(match[0]) : 5;
  };

  const scoreItem = (hack) => {
    let score = 0;
    const text = `${hack.title} ${hack.description} ${(hack.steps || []).join(' ')}`.toLowerCase();

    // 1. Ingredient match (highest priority)
    const matched = keywords.filter((kw) => text.includes(kw));
    score += matched.length * 10;

    // 2. Budget fit
    if (budget === 0 && hack.costInr === 0) score += 8;
    else if (hack.costInr <= budget) score += 4;
    else score -= 6;

    // 3. Time fit
    if (parseMins(hack.prepTime) <= time) score += 4;
    else score -= 3;

    // 4. Mood fit
    const hints = moodHints[mood] || [];
    if (hints.some((h) => text.includes(h))) score += 5;

    return { hack, score, matched };
  };

  const pickBest = (type) => {
    const candidates = hacks
      .filter((h) => h.type === type)
      .map(scoreItem)
      .sort((a, b) => b.score - a.score);

    return candidates[0] || { hack: hacks[0], matched: [] };
  };

  const drink = pickBest('drink');
  const snack = pickBest('snack');
  const activity = pickBest('activity');

  const allMatched = [
    ...new Set([...drink.matched, ...snack.matched, ...activity.matched]),
  ];
  const totalCost =
    (drink.hack?.costInr || 0) +
    (snack.hack?.costInr || 0) +
    (activity.hack?.costInr || 0);

  return {
    drink: `${drink.hack.title} — ${drink.hack.description}`,
    snack: `${snack.hack.title} — ${snack.hack.description}`,
    activity: `${activity.hack.title} — ${activity.hack.description}`,
    estimatedCostInr: totalCost,
    vibeLine: vibeLines[mood] || 'Warm moments, crafted for your evening.',
    matchedNote:
      allMatched.length > 0
        ? `Matched your items: ${allMatched.join(', ')}`
        : `Tailored for ${mood.toLowerCase()} mood · ${time} mins · ${
            budget === 0 ? 'Free (₹0)' : `Under ₹${budget}`
          }`,
  };
}

function Snowfall() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 34 }).map((_, i) => ({
        id: i,
        left: `${(i * 3.1) % 100}%`,
        size: 10 + (i % 4) * 5,
        duration: 8 + (i % 7) * 2.1,
        delay: -(i * 0.8),
      })),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-40"
    >
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={{
            left: f.left,
            fontSize: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}

export default function App() {
  const [mood, setMood] = useState('Stressed');
  const [time, setTime] = useState(15);
  const [budget, setBudget] = useState(30);
  const [items, setItems] = useState('milk, ginger, bread');
  const [combo, setCombo] = useState(null);
  const [loading, setLoading] = useState(false);

  const [hacks, setHacks] = useState(INITIAL_HACKS);
  const [filter, setFilter] = useState('all');
  const [upvotedIds, setUpvotedIds] = useState([]);
  const [challengeDone, setChallengeDone] = useState(false);
  const [challengeCount, setChallengeCount] = useState(42);

  const [showModal, setShowModal] = useState(false);
  const [selectedHack, setSelectedHack] = useState(null);
  const [newHack, setNewHack] = useState({
    title: '',
    type: 'drink',
    costInr: 0,
    prepTime: '5 mins',
    image: '',
    description: '',
    stepsText: '',
  });

  // Track mouse position for magnetic shine background
  useEffect(() => {
    const handleMove = (e) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
    };
    window.addEventListener('pointermove', handleMove);
    return () => window.removeEventListener('pointermove', handleMove);
  }, []);

  useEffect(() => {
    if (!API_URL) return;
    fetch(`${API_URL}/community`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setHacks(data);
      })
      .catch((err) => console.error('Using local hacks fallback:', err));
  }, []);

  const handleBrew = async () => {
    setLoading(true);
    try {
      if (API_URL) {
        const res = await fetch(`${API_URL}/brew`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mood, time, budget, items }),
        });
        const data = await res.json();
        setCombo(data);
      } else {
        await new Promise((r) => setTimeout(r, 350));
        const result = matchCozyMoment(hacks, { mood, time, budget, items });
        setCombo(result);
      }
    } catch (err) {
      console.error('Brew fallback used:', err);
      setCombo(matchCozyMoment(hacks, { mood, time, budget, items }));
    } finally {
      setLoading(false);
    }
  };

  const handleUpvote = async (id) => {
    if (upvotedIds.includes(id)) return;
    setHacks((prev) =>
      prev.map((h) => (h.id === id ? { ...h, upvotes: (h.upvotes || 0) + 1 } : h))
    );
    setUpvotedIds((prev) => [...prev, id]);

    if (API_URL) {
      try {
        await fetch(`${API_URL}/upvote`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id }),
        });
      } catch (err) {
        console.error('Upvote sync failed:', err);
      }
    }
  };

  const handleCompleteChallenge = () => {
    if (challengeDone) return;
    setChallengeDone(true);
    setChallengeCount((c) => c + 1);
  };

  const handleAddHack = async (e) => {
    e.preventDefault();
    if (!newHack.title.trim() || !newHack.description.trim()) return;

    const parsedSteps = newHack.stepsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: newHack.title.trim(),
      type: newHack.type,
      costInr: Number(newHack.costInr) || 0,
      prepTime: newHack.prepTime.trim() || '5 mins',
      image:
        newHack.image.trim() || TYPE_IMAGES[newHack.type] || TYPE_IMAGES.drink,
      description: newHack.description.trim(),
      steps:
        parsedSteps.length > 0 ? parsedSteps : [newHack.description.trim()],
    };

    try {
      if (API_URL) {
        const res = await fetch(`${API_URL}/community`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const saved = await res.json();
        setHacks((prev) => [saved, ...prev]);
      } else {
        setHacks((prev) => [
          { id: String(Date.now()), ...payload, upvotes: 1 },
          ...prev,
        ]);
      }
    } catch (err) {
      console.error('Add hack fallback:', err);
      setHacks((prev) => [
        { id: String(Date.now()), ...payload, upvotes: 1 },
        ...prev,
      ]);
    }

    setNewHack({
      title: '',
      type: 'drink',
      costInr: 0,
      prepTime: '5 mins',
      image: '',
      description: '',
      stepsText: '',
    });
    setShowModal(false);
  };

  const getHackImage = (hack) =>
    hack.image || TYPE_IMAGES[hack.type] || TYPE_IMAGES.drink;

  const visibleHacks =
    filter === 'all' ? hacks : hacks.filter((h) => h.type === filter);

  return (
    <div className="min-h-screen relative text-[#2C1B12]">
      {/* Magnetic Cursor Shine Overlay */}
      <div className="magnetic-shine" aria-hidden="true" />

      {/* Live Falling Snowflakes */}
      <Snowfall />

      {/* Polished Full-Width Rectangular Glass Menu Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 w-full bg-[#24140B]/70 backdrop-blur-xl border-b border-[#F2D5B0]/25 shadow-lg shadow-black/15">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-3 group">
            <div className="w-9 h-9 bg-gradient-to-br from-[#F5E4CC] to-[#C89B63] text-[#24140B] flex items-center justify-center shadow-md group-hover:scale-105 transition">
              <Coffee className="w-4.5 h-4.5" />
            </div>
            <div className="leading-none">
              <span className="font-display text-2xl font-bold tracking-wider text-[#FFF8EE] block">
                Cozy Cup
              </span>
              <span className="text-[9px] uppercase tracking-[0.22em] text-[#E6C79C]/90 font-semibold">
                Winter Journal
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-9 text-[13px] uppercase tracking-[0.12em] font-medium text-[#F5E6D3]/90">
            <a href="#brew" className="nav-link hover:text-[#FFF8EE] transition">
              Brew Studio
            </a>
            <a href="#wall" className="nav-link hover:text-[#FFF8EE] transition">
              Recipes & Hacks
            </a>
            <a
              href="#challenge"
              className="nav-link hover:text-[#FFF8EE] transition"
            >
              Daily Ritual
            </a>
          </nav>

          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-[#F2D5B0] to-[#D4A36A] hover:brightness-105 text-[#24140B] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-md transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Share Hack
          </button>
        </div>
      </header>

      {/* Split Hero Section — Glowing "Cozy Cup" Visible First & Center */}
      <section className="relative bg-gradient-to-br from-[#3B2112] via-[#5C361E] to-[#8C5C38] text-[#FFF8EE] overflow-hidden pt-20 border-b border-[#D4BE9E]/40">
        <div className="max-w-6xl mx-auto px-5 py-16 sm:py-24 grid lg:grid-cols-2 gap-10 items-center relative z-20">
          <div className="space-y-5 animate-fade-up">
            <div>
              <h1 className="font-display hero-glow-title text-6xl sm:text-7xl lg:text-8xl font-bold tracking-tight leading-none">
                Cozy Cup
              </h1>
              <p className="font-script text-3xl sm:text-4xl text-[#F2D5B0] mt-2">
                Sip slowly, live warmly
              </p>
            </div>

            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#FFF8EE]/10 border border-[#FFF8EE]/30 text-[11px] uppercase tracking-[0.16em] font-semibold text-[#F7E6CF]">
              <Snowflake className="w-3.5 h-3.5" /> Winter Edition · Under ₹100
            </span>

            <p className="text-base sm:text-lg text-[#F0DEC7] max-w-lg leading-relaxed">
              Warm moments, without the café bill. Turn everyday kitchen
              ingredients into comforting drinks, quick snacks, and peaceful
              winter rituals—all curated for real budgets.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="#brew"
                className="px-6 py-3.5 bg-gradient-to-r from-[#F5E4CC] to-[#E2C299] text-[#2C1B12] font-bold text-xs uppercase tracking-[0.14em] flex items-center gap-2 shadow-lg hover:brightness-105 transition"
              >
                <Sparkles className="w-4 h-4" /> Brew My Moment
              </a>
              <a
                href="#wall"
                className="px-6 py-3.5 bg-[#FFF8EE]/10 hover:bg-[#FFF8EE]/20 border border-[#FFF8EE]/35 text-[#FFF8EE] font-semibold text-xs uppercase tracking-[0.14em] flex items-center gap-2 transition"
              >
                Browse {hacks.length} Recipes & Activities{' '}
                <ArrowDown className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="relative">
            <div className="p-2 bg-[#FFF8EE]/10 border border-[#F5E6D3]/35">
              <img
                src={HERO_IMAGE}
                alt="Steaming warm winter cup of coffee on a cozy table"
                className="w-full h-72 sm:h-[420px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Brew My Moment Studio — Sharp Editorial Frame */}
      <section id="brew" className="max-w-6xl mx-auto px-5 py-16 relative z-20">
        <div className="bg-[#FAF4EC] border border-[#D4BE9E] p-6 sm:p-10">
          <div className="max-w-2xl mb-8 pb-5 border-b border-[#E5D5C0]">
            <p className="font-script text-2xl text-[#8C5530]">
              Crafted for your evening
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold">
              Brew My Moment
            </h2>
            <p className="text-sm sm:text-base text-[#6A4630] mt-2">
              Pick your mood, time, and budget—we will pair a warm drink, quick
              snack, and cozy activity tailored to what you have on hand.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#D4BE9E] border border-[#D4BE9E]">
            <div className="bg-[#FFFDF9] p-5">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E4A36] block mb-3">
                Mood
              </label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m.label}
                    onClick={() => setMood(m.label)}
                    className={`px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                      mood === m.label
                        ? 'bg-[#24140B] text-[#FFF8EE] border-[#24140B]'
                        : 'bg-[#FAF4EC] text-[#4E2C17] border-[#D4BE9E] hover:bg-[#EFE2D0]'
                    }`}
                  >
                    {m.emoji} {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#FFFDF9] p-5">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E4A36] flex items-center gap-1.5 mb-3">
                <Clock className="w-3.5 h-3.5" /> Time
              </label>
              <div className="flex flex-wrap gap-2">
                {TIMES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTime(t)}
                    className={`px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                      time === t
                        ? 'bg-[#24140B] text-[#FFF8EE] border-[#24140B]'
                        : 'bg-[#FAF4EC] text-[#4E2C17] border-[#D4BE9E] hover:bg-[#EFE2D0]'
                    }`}
                  >
                    {t} mins
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#FFFDF9] p-5">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E4A36] flex items-center gap-1.5 mb-3">
                <Wallet className="w-3.5 h-3.5" /> Budget
              </label>
              <div className="flex flex-wrap gap-2">
                {BUDGETS.map((b) => (
                  <button
                    key={b.value}
                    onClick={() => setBudget(b.value)}
                    className={`px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                      budget === b.value
                        ? 'bg-[#24140B] text-[#FFF8EE] border-[#24140B]'
                        : 'bg-[#FAF4EC] text-[#4E2C17] border-[#D4BE9E] hover:bg-[#EFE2D0]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#FFFDF9] p-5">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E4A36] block mb-3">
                Items On Hand
              </label>
              <input
                type="text"
                value={items}
                onChange={(e) => setItems(e.target.value)}
                placeholder="lemon, ginger, tea..."
                className="w-full px-3 py-2 bg-[#FAF4EC] border border-[#D4BE9E] text-xs focus:outline-none focus:border-[#24140B]"
              />
            </div>
          </div>

          <button
            onClick={handleBrew}
            disabled={loading}
            className="mt-7 px-8 py-3.5 bg-[#24140B] hover:bg-[#4E2C17] active:scale-[0.98] text-[#FFF8EE] font-semibold text-xs uppercase tracking-[0.16em] flex items-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Brewing your cozy moment...' : 'Brew My Moment'}
          </button>

          {combo && (
            <div className="animate-fade-up mt-8 p-6 bg-[#FFFDF9] border border-[#D4BE9E] space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5D5C0]">
                <div>
                  <p className="font-display text-2xl italic text-[#5A3A25]">
                    "{combo.vibeLine}"
                  </p>
                  {combo.matchedNote && (
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#8C5530] font-semibold mt-1">
                      {combo.matchedNote}
                    </p>
                  )}
                </div>
                <span className="px-4 py-1.5 bg-[#24140B] text-[#FFF8EE] text-[11px] uppercase tracking-wider font-bold">
                  Estimated ~₹{combo.estimatedCostInr}
                </span>
              </div>
              <div className="grid md:grid-cols-3 gap-px bg-[#D4BE9E] border border-[#D4BE9E]">
                <div className="p-5 bg-[#FAF4EC]">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-bold text-[#7A4929] mb-2">
                    <Coffee className="w-4 h-4" /> Drink
                  </div>
                  <p className="text-sm leading-relaxed">{combo.drink}</p>
                </div>
                <div className="p-5 bg-[#FAF4EC]">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-bold text-[#7A4929] mb-2">
                    <UtensilsCrossed className="w-4 h-4" /> Snack
                  </div>
                  <p className="text-sm leading-relaxed">{combo.snack}</p>
                </div>
                <div className="p-5 bg-[#FAF4EC]">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] font-bold text-[#7A4929] mb-2">
                    <BookOpen className="w-4 h-4" /> Activity
                  </div>
                  <p className="text-sm leading-relaxed">{combo.activity}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Daily Cozy Challenge Banner — Editorial Strip */}
      <section
        id="challenge"
        className="max-w-6xl mx-auto px-5 pb-14 relative z-20"
      >
        <div className="p-6 sm:p-8 bg-[#EFE2D0] border border-[#D4BE9E] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <p className="font-script text-2xl text-[#6E3E20]">
              Today's tiny ritual
            </p>
            <h3 className="font-display text-3xl font-bold">
              Put your phone in another room until your chai cools.
            </h3>
            <p className="text-xs uppercase tracking-[0.12em] text-[#5A3A25] mt-2 font-semibold">
              {challengeCount} cozy souls joined today
            </p>
          </div>
          <button
            onClick={handleCompleteChallenge}
            className={`shrink-0 px-6 py-3 font-semibold text-xs uppercase tracking-[0.14em] flex items-center gap-2 transition cursor-pointer ${
              challengeDone
                ? 'bg-[#2D6E41] text-white'
                : 'bg-[#24140B] hover:bg-[#4E2C17] text-[#FFF8EE]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {challengeDone ? 'Challenge Completed' : 'I Did It Today'}
          </button>
        </div>
      </section>

      {/* Community Cozy Wall — Sharp Editorial Magazine Grid */}
      <section id="wall" className="max-w-6xl mx-auto px-5 pb-20 relative z-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="font-script text-2xl text-[#8C5530]">
              Handpicked comfort
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold flex items-center gap-2">
              <Heart className="w-7 h-7 text-[#9E4F28]" /> Recipes & Cozy Wall
            </h2>
          </div>

          <div className="flex flex-wrap border border-[#D4BE9E] bg-[#FAF4EC]">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={`px-4 py-2 text-[11px] uppercase tracking-[0.14em] font-bold transition cursor-pointer border-r last:border-r-0 border-[#D4BE9E] ${
                  filter === f.value
                    ? 'bg-[#24140B] text-[#FFF8EE]'
                    : 'text-[#5A3A25] hover:bg-[#EFE2D0]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-[#D4BE9E] border border-[#D4BE9E]">
          {visibleHacks.map((hack) => {
            const isUpvoted = upvotedIds.includes(hack.id);
            return (
              <article
                key={hack.id}
                className="bg-[#FAF4EC] hover:bg-[#FFFDF9] transition-colors flex flex-col group"
              >
                {/* Sharp Frame Image */}
                <div className="relative h-52 overflow-hidden border-b border-[#D4BE9E] bg-[#EEDCC5]">
                  <img
                    src={getHackImage(hack)}
                    alt={hack.title}
                    onError={(e) => {
                      e.currentTarget.src =
                        TYPE_IMAGES[hack.type] || TYPE_IMAGES.drink;
                    }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="absolute bottom-0 left-0 text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1.5 bg-[#24140B] text-[#F5E6D3]">
                    {hack.type}
                  </span>
                </div>

                {/* Editorial Text Block */}
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.15em] text-[#8C5530] font-semibold border-b border-[#E5D5C0] pb-2 mb-3">
                      <span>{hack.prepTime || '5 mins'}</span>
                      <span>
                        {hack.costInr === 0 ? 'Free' : `₹${hack.costInr}`}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl sm:text-[26px] font-bold leading-snug text-[#2C1B12] mb-2">
                      {hack.title}
                    </h3>
                    <p className="text-sm text-[#6A4630] leading-relaxed">
                      {hack.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E5D5C0]">
                    <button
                      onClick={() => handleUpvote(hack.id)}
                      className={`flex items-center gap-1.5 text-xs uppercase tracking-wider font-bold transition cursor-pointer ${
                        isUpvoted
                          ? 'text-[#A43B16]'
                          : 'text-[#5A3A25] hover:text-[#2C1B12]'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      {hack.upvotes} Tried
                    </button>

                    <button
                      onClick={() => setSelectedHack(hack)}
                      className="text-xs font-bold uppercase tracking-[0.12em] text-[#2C1B12] border-b border-[#2C1B12] pb-0.5 hover:text-[#8C5530] hover:border-[#8C5530] transition flex items-center gap-1 cursor-pointer"
                    >
                      {hack.type === 'activity' ? 'View Ritual' : 'Read Recipe'}{' '}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-20 bg-[#24140B] text-[#EEDBC3] py-10 px-5 text-center text-sm border-t border-[#D4BE9E]/30">
        <p className="font-script text-3xl text-[#F2D5B0] mb-1">Cozy Cup</p>
        <p className="opacity-80 text-xs uppercase tracking-[0.14em]">
          Built with warmth for Winter Hacks 2026 · Affordable comfort for
          everyone.
        </p>
      </footer>

      {/* Recipe / Activity Steps Modal */}
      {selectedHack && (
        <div className="fixed inset-0 bg-[#24140B]/65 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="animate-fade-up bg-[#FFFDF9] w-full max-w-lg shadow-2xl border border-[#D4BE9E]">
            <div className="relative h-52 bg-[#EEDCC5] border-b border-[#D4BE9E]">
              <img
                src={getHackImage(selectedHack)}
                alt={selectedHack.title}
                onError={(e) => {
                  e.currentTarget.src =
                    TYPE_IMAGES[selectedHack.type] || TYPE_IMAGES.drink;
                }}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedHack(null)}
                className="absolute top-3 right-3 p-2 bg-[#24140B]/80 text-white hover:bg-[#24140B] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-2 text-[11px] font-bold text-[#8C5530] uppercase tracking-[0.16em]">
                <span>{selectedHack.type}</span>
                <span>·</span>
                <span>{selectedHack.prepTime || '5 mins'}</span>
                <span>·</span>
                <span>
                  {selectedHack.costInr === 0
                    ? 'Free'
                    : `₹${selectedHack.costInr}`}
                </span>
              </div>
              <h3 className="font-display text-3xl font-bold leading-tight">
                {selectedHack.title}
              </h3>
              <p className="text-sm text-[#6A4630]">
                {selectedHack.description}
              </p>

              <div className="bg-[#FAF4EC] p-4 border border-[#D4BE9E] space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#6E3E20]">
                  How to do it
                </p>
                <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#3E2414]">
                  {(selectedHack.steps || [selectedHack.description]).map(
                    (step, i) => (
                      <li key={i} className="leading-relaxed">
                        {step}
                      </li>
                    )
                  )}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Polished Share a Cozy Hack Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-[#24140B]/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="animate-fade-up bg-[#FFFDF9] w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl border border-[#D4BE9E]">
            {/* Modal Header Banner */}
            <div className="bg-[#24140B] text-[#FFF8EE] px-6 py-5 flex items-start justify-between border-b border-[#D4BE9E]/30">
              <div>
                <p className="font-script text-xl text-[#F2D5B0] leading-none mb-1">
                  Submit to the journal
                </p>
                <h3 className="font-display text-3xl font-bold leading-tight">
                  Share a Cozy Hack
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 text-[#F5E6D3] hover:bg-[#FFF8EE]/15 transition cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddHack} className="p-6 space-y-5">
              {/* Category Selector Tabs */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6E4A36] block mb-2">
                  Category
                </label>
                <div className="grid grid-cols-3 border border-[#D4BE9E] bg-[#FAF4EC]">
                  {[
                    { value: 'drink', label: 'Drink' },
                    { value: 'snack', label: 'Snack' },
                    { value: 'activity', label: 'Activity' },
                  ].map((cat) => (
                    <button
                      type="button"
                      key={cat.value}
                      onClick={() => setNewHack({ ...newHack, type: cat.value })}
                      className={`py-2.5 text-[11px] uppercase tracking-[0.15em] font-bold border-r last:border-r-0 border-[#D4BE9E] transition cursor-pointer ${
                        newHack.type === cat.value
                          ? 'bg-[#24140B] text-[#FFF8EE]'
                          : 'text-[#5A3A25] hover:bg-[#EFE2D0]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6E4A36] block mb-1.5">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={newHack.title}
                  onChange={(e) =>
                    setNewHack({ ...newHack, title: e.target.value })
                  }
                  placeholder="e.g., Masala Maggi in a Mug"
                  className="w-full px-3.5 py-2.5 bg-[#FAF4EC] border border-[#D4BE9E] text-sm focus:outline-none focus:border-[#24140B] transition"
                />
              </div>

              {/* Cost & Prep Time */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6E4A36] block mb-1.5">
                    Estimated Cost (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newHack.costInr}
                    onChange={(e) =>
                      setNewHack({ ...newHack, costInr: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 bg-[#FAF4EC] border border-[#D4BE9E] text-sm focus:outline-none focus:border-[#24140B] transition"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6E4A36] block mb-1.5">
                    Prep Time
                  </label>
                  <input
                    type="text"
                    value={newHack.prepTime}
                    onChange={(e) =>
                      setNewHack({ ...newHack, prepTime: e.target.value })
                    }
                    placeholder="e.g., 5 mins"
                    className="w-full px-3.5 py-2.5 bg-[#FAF4EC] border border-[#D4BE9E] text-sm focus:outline-none focus:border-[#24140B] transition"
                  />
                </div>
              </div>

              {/* Short Description */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6E4A36] block mb-1.5">
                  Short Description
                </label>
                <textarea
                  required
                  rows={2}
                  value={newHack.description}
                  onChange={(e) =>
                    setNewHack({ ...newHack, description: e.target.value })
                  }
                  placeholder="A quick one-liner about why this feels cozy..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF4EC] border border-[#D4BE9E] text-sm focus:outline-none focus:border-[#24140B] transition"
                />
              </div>

              {/* Steps */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6E4A36] block mb-1.5">
                  Steps (One per line, optional)
                </label>
                <textarea
                  rows={3}
                  value={newHack.stepsText}
                  onChange={(e) =>
                    setNewHack({ ...newHack, stepsText: e.target.value })
                  }
                  placeholder={'Boil water with ginger...\nPour into your favourite mug...'}
                  className="w-full px-3.5 py-2.5 bg-[#FAF4EC] border border-[#D4BE9E] text-sm focus:outline-none focus:border-[#24140B] transition"
                />
              </div>

              {/* Optional Photo URL */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#6E4A36] flex items-center gap-1.5 mb-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> Photo URL (Optional)
                </label>
                <input
                  type="url"
                  value={newHack.image}
                  onChange={(e) =>
                    setNewHack({ ...newHack, image: e.target.value })
                  }
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 bg-[#FAF4EC] border border-[#D4BE9E] text-sm focus:outline-none focus:border-[#24140B] transition"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#E5D5C0]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-3 border border-[#D4BE9E] text-[#5A3A25] text-xs uppercase tracking-[0.14em] font-bold hover:bg-[#EFE2D0] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-3 bg-[#24140B] hover:bg-[#4E2C17] text-[#FFF8EE] font-semibold text-xs uppercase tracking-[0.16em] transition cursor-pointer"
                >
                  Post to Cozy Wall
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}