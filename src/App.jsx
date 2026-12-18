import { useState, useEffect } from 'react';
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
} from 'lucide-react';

// Leave blank for local demo mode.
// Once AWS API Gateway is ready, add VITE_API_URL in a .env file!
const API_URL = import.meta.env.VITE_API_URL || '';

const MOODS = ['Tired', 'Stressed', 'Bored', 'Festive'];
const TIMES = [5, 15, 30];
const BUDGETS = [
  { label: 'Free (₹0)', value: 0 },
  { label: 'Under ₹30', value: 30 },
  { label: 'Under ₹100', value: 100 },
];

const INITIAL_HACKS = [
  {
    id: '1',
    title: 'Adrak Elaichi Chai + Parle-G',
    type: 'drink',
    costInr: 15,
    description: 'Crush fresh ginger and cardamom into boiling milk. Dip biscuits like it is 2012.',
    upvotes: 18,
  },
  {
    id: '2',
    title: 'Toasted Bread + Butter + Sugar',
    type: 'snack',
    costInr: 10,
    description: 'Crispy pan-toasted bread topped with salted butter and a sprinkle of sugar or cinnamon.',
    upvotes: 24,
  },
  {
    id: '3',
    title: '10-Min Window Stargaze + Lo-Fi',
    type: 'activity',
    costInr: 0,
    description: 'Wrap yourself in a blanket, turn off room lights, and listen to 3 soft songs.',
    upvotes: 15,
  },
];

const FALLBACK_COMBOS = [
  {
    drink: 'Adrak Chai — Boil water, crushed ginger, tea leaves, and milk for 4 mins.',
    snack: 'Butter-Sugar Toast — Crisp bread in a pan with butter and a dash of cinnamon.',
    activity: 'Put your phone on silent and doodle or journal 3 good things from this week.',
    estimatedCostInr: 20,
    vibeLine: 'You do not need a fancy cafe to feel warm and taken care of tonight.',
  },
  {
    drink: 'Instant Hot Cocoa — Warm milk + coffee powder + cocoa + a pinch of salt.',
    snack: 'Roasted Peanut Chaat — Peanuts, chopped onion, lime, and chaat masala.',
    activity: 'Pick one nostalgic comfort song and stretch your shoulders for 5 minutes.',
    estimatedCostInr: 35,
    vibeLine: 'Slow down—your only job for the next few minutes is to stay cozy.',
  },
  {
    drink: 'Lemon Honey Ginger Water — Hot water, crushed ginger, lemon squeeze, and honey.',
    snack: 'Warm Banana Oats — Mash a banana into quick oats with a pinch of elaichi.',
    activity: 'Sit by the window wrapped in a shawl and just watch the evening wind down.',
    estimatedCostInr: 15,
    vibeLine: 'Simple, warm, and kind to your wallet—just the way winter should be.',
  },
];

export default function App() {
  const [mood, setMood] = useState('Stressed');
  const [time, setTime] = useState(15);
  const [budget, setBudget] = useState(30);
  const [items, setItems] = useState('milk, ginger, bread');
  const [combo, setCombo] = useState(null);
  const [loading, setLoading] = useState(false);

  const [hacks, setHacks] = useState(INITIAL_HACKS);
  const [upvotedIds, setUpvotedIds] = useState([]);
  const [challengeDone, setChallengeDone] = useState(false);
  const [challengeCount, setChallengeCount] = useState(42);

  const [showModal, setShowModal] = useState(false);
  const [newHack, setNewHack] = useState({
    title: '',
    type: 'drink',
    costInr: 0,
    description: '',
  });

  // Load community hacks from AWS Lambda + DynamoDB when API_URL is set
  useEffect(() => {
    if (!API_URL) return;
    fetch(`${API_URL}/community`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setHacks(data);
        }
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
        await new Promise((r) => setTimeout(r, 500));
        const picked =
          FALLBACK_COMBOS[Math.floor(Math.random() * FALLBACK_COMBOS.length)];
        setCombo({
          ...picked,
          estimatedCostInr: Math.min(picked.estimatedCostInr, budget === 0 ? 0 : budget),
        });
      }
    } catch (err) {
      console.error('Brew fallback used:', err);
      setCombo(FALLBACK_COMBOS[0]);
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

    const payload = {
      title: newHack.title.trim(),
      type: newHack.type,
      costInr: Number(newHack.costInr) || 0,
      description: newHack.description.trim(),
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

    setNewHack({ title: '', type: 'drink', costInr: 0, description: '' });
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-[#FFF8F0] text-[#2C1B12] pb-16">
      {/* Header */}
      <header className="max-w-4xl mx-auto px-4 pt-8 pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#8C4A27] text-[#FFF8F0] flex items-center justify-center shadow-sm">
            <Coffee className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Cozy Cup</h1>
            <p className="text-sm text-[#6E4A36]">
              Your affordable winter comfort companion
            </p>
          </div>
        </div>

        {/* Daily Challenge Pill */}
        <button
          onClick={handleCompleteChallenge}
          className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border text-left transition cursor-pointer ${
            challengeDone
              ? 'bg-[#E6F2EA] border-[#6FA37E] text-[#1F4A2C]'
              : 'bg-[#FFF1E2] border-[#E8C8A9] hover:border-[#8C4A27]'
          }`}
        >
          <CheckCircle2
            className={`w-5 h-5 shrink-0 ${
              challengeDone ? 'text-[#2D6E41]' : 'text-[#8C4A27]'
            }`}
          />
          <div className="text-xs leading-snug">
            <span className="font-semibold block">
              {challengeDone ? 'Challenge Done!' : 'Daily Cozy Challenge'}
            </span>
            <span className="opacity-80">
              Phone away until your chai cools · {challengeCount} joined
            </span>
          </div>
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4 space-y-10">
        {/* Brew My Moment Card */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#EEDCC8]">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-5 h-5 text-[#8C4A27]" />
            <h2 className="text-xl font-bold">Brew My Moment</h2>
          </div>
          <p className="text-sm text-[#6E4A36] mb-6">
            Tell us how you feel and what is in your kitchen—we will craft a cozy combo.
          </p>

          <div className="grid sm:grid-cols-2 gap-6">
            {/* Mood */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6E4A36] block mb-2">
                Mood
              </label>
              <div className="flex flex-wrap gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    onClick={() => setMood(m)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                      mood === m
                        ? 'bg-[#8C4A27] text-white shadow-sm'
                        : 'bg-[#FFF5EA] text-[#5B3A29] hover:bg-[#F5E4D2]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Time */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6E4A36] flex items-center gap-1 mb-2">
                <Clock className="w-3.5 h-3.5" /> Time Available
              </label>
              <div className="flex flex-wrap gap-2">
                {TIMES.map((t) => (
                  <button
                    key={t}
                    onClick={() => setTime(t)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                      time === t
                        ? 'bg-[#8C4A27] text-white shadow-sm'
                        : 'bg-[#FFF5EA] text-[#5B3A29] hover:bg-[#F5E4D2]'
                    }`}
                  >
                    {t} mins
                  </button>
                ))}
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6E4A36] flex items-center gap-1 mb-2">
                <Wallet className="w-3.5 h-3.5" /> Max Budget
              </label>
              <div className="flex flex-wrap gap-2">
                {BUDGETS.map((b) => (
                  <button
                    key={b.value}
                    onClick={() => setBudget(b.value)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer ${
                      budget === b.value
                        ? 'bg-[#8C4A27] text-white shadow-sm'
                        : 'bg-[#FFF5EA] text-[#5B3A29] hover:bg-[#F5E4D2]'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Ingredients */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-[#6E4A36] block mb-2">
                Items On Hand
              </label>
              <input
                type="text"
                value={items}
                onChange={(e) => setItems(e.target.value)}
                placeholder="e.g., milk, ginger, bread, kettle"
                className="w-full px-4 py-2 rounded-xl bg-[#FFF5EA] border border-[#E6CEB5] text-sm focus:outline-none focus:ring-2 focus:ring-[#8C4A27]/30"
              />
            </div>
          </div>

          <button
            onClick={handleBrew}
            disabled={loading}
            className="mt-6 w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#2C1B12] hover:bg-[#432B1E] text-[#FFF8F0] font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Brewing your cozy moment...' : 'Brew My Moment'}
          </button>

          {/* Result Card */}
          {combo && (
            <div className="mt-6 p-5 rounded-2xl bg-[#FFF5EA] border border-[#E5C9AC] space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium italic text-[#6E4A36]">
                  "{combo.vibeLine}"
                </p>
                <span className="shrink-0 px-3 py-1 rounded-full bg-[#8C4A27] text-white text-xs font-bold">
                  ~₹{combo.estimatedCostInr}
                </span>
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <div className="bg-white p-3.5 rounded-xl border border-[#EEDCC8]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#8C4A27] mb-1">
                    <Coffee className="w-3.5 h-3.5" /> DRINK
                  </div>
                  <p className="text-sm">{combo.drink}</p>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-[#EEDCC8]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#8C4A27] mb-1">
                    <UtensilsCrossed className="w-3.5 h-3.5" /> SNACK
                  </div>
                  <p className="text-sm">{combo.snack}</p>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-[#EEDCC8]">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#8C4A27] mb-1">
                    <BookOpen className="w-3.5 h-3.5" /> ACTIVITY
                  </div>
                  <p className="text-sm">{combo.activity}</p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Community Cozy Wall */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#C25A34]" /> Cozy Wall
              </h2>
              <p className="text-sm text-[#6E4A36]">
                Affordable winter hacks shared by the community
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 rounded-xl bg-[#8C4A27] hover:bg-[#733C1F] text-white text-sm font-medium flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Share a Hack
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {hacks.map((hack) => {
              const isUpvoted = upvotedIds.includes(hack.id);
              return (
                <div
                  key={hack.id}
                  className="bg-white rounded-2xl p-5 border border-[#EEDCC8] flex flex-col justify-between gap-4 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FFF1E2] text-[#8C4A27]">
                        {hack.type}
                      </span>
                      <span className="text-xs font-semibold text-[#5B3A29]">
                        {hack.costInr === 0 ? 'Free' : `₹${hack.costInr}`}
                      </span>
                    </div>
                    <h3 className="font-bold text-base mb-1">{hack.title}</h3>
                    <p className="text-sm text-[#6E4A36]">{hack.description}</p>
                  </div>

                  <button
                    onClick={() => handleUpvote(hack.id)}
                    className={`self-start flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isUpvoted
                        ? 'bg-[#FFE4D6] text-[#B8431B]'
                        : 'bg-[#FFF5EA] text-[#5B3A29] hover:bg-[#FFEBD6]'
                    }`}
                  >
                    <Flame className="w-3.5 h-3.5" />
                    Tried It · {hack.upvotes}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Share Hack Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-xl border border-[#EEDCC8]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Share a Cozy Hack</h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg hover:bg-[#FFF5EA] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddHack} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#6E4A36] block mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={newHack.title}
                  onChange={(e) => setNewHack({ ...newHack, title: e.target.value })}
                  placeholder="e.g., Masala Maggi in a Mug"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FFF5EA] border border-[#E6CEB5] text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#6E4A36] block mb-1">
                    Type
                  </label>
                  <select
                    value={newHack.type}
                    onChange={(e) => setNewHack({ ...newHack, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#FFF5EA] border border-[#E6CEB5] text-sm"
                  >
                    <option value="drink">Drink</option>
                    <option value="snack">Snack</option>
                    <option value="activity">Activity</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#6E4A36] block mb-1">
                    Cost (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={newHack.costInr}
                    onChange={(e) => setNewHack({ ...newHack, costInr: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#FFF5EA] border border-[#E6CEB5] text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-[#6E4A36] block mb-1">
                  Short Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={newHack.description}
                  onChange={(e) =>
                    setNewHack({ ...newHack, description: e.target.value })
                  }
                  placeholder="How do you make or do it?"
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FFF5EA] border border-[#E6CEB5] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#8C4A27] hover:bg-[#733C1F] text-white font-semibold text-sm cursor-pointer"
              >
                Post to Cozy Wall
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}