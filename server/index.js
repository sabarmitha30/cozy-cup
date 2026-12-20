import express from 'express';
import cors from 'cors';
import {
  DynamoDBClient,
  CreateTableCommand,
  ListTablesCommand,
} from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';

const app = express();
app.use(cors());
app.use(express.json());

const TABLE_NAME = process.env.DYNAMODB_TABLE || 'CozyCupHacks';
const DYNAMODB_ENDPOINT = process.env.DYNAMODB_ENDPOINT || ''; // e.g., http://localhost:8000

// Configure AWS SDK v3 for DynamoDB Local or AWS Cloud
const clientConfig = {
  region: process.env.AWS_REGION || 'ap-south-1',
};

if (DYNAMODB_ENDPOINT) {
  clientConfig.endpoint = DYNAMODB_ENDPOINT;
  clientConfig.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
  };
}

const ddbClient = new DynamoDBClient(clientConfig);
const docClient = DynamoDBDocumentClient.from(ddbClient);
let useDynamoDB = Boolean(DYNAMODB_ENDPOINT);

const TYPE_IMAGES = {
  drink:
    'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
  snack:
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
  activity:
    'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
};

let memoryHacks = [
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
// Initialize table & seed data in DynamoDB Local if enabled
async function initDynamoDB() {
  if (!useDynamoDB) {
    console.log('ℹ️  No DYNAMODB_ENDPOINT set — running in-memory fallback mode.');
    return;
  }
  try {
    const { TableNames = [] } = await ddbClient.send(new ListTablesCommand({}));
    if (!TableNames.includes(TABLE_NAME)) {
      await ddbClient.send(
        new CreateTableCommand({
          TableName: TABLE_NAME,
          AttributeDefinitions: [{ AttributeName: 'id', AttributeType: 'S' }],
          KeySchema: [{ AttributeName: 'id', KeyType: 'HASH' }],
          BillingMode: 'PAY_PER_REQUEST',
        })
      );
      console.log(`✅ Created DynamoDB table: ${TABLE_NAME}`);
    }

    const scan = await docClient.send(new ScanCommand({ TableName: TABLE_NAME }));
    if (!scan.Items || scan.Items.length === 0) {
      for (const item of memoryHacks) {
        await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: item }));
      }
      console.log(`✅ Seeded ${memoryHacks.length} items into ${TABLE_NAME}`);
    }
    console.log(`🚀 Connected to DynamoDB Local at ${DYNAMODB_ENDPOINT}`);
  } catch (err) {
    console.warn('⚠️  DynamoDB unreachable, falling back to in-memory store:', err.message);
    useDynamoDB = false;
  }
}

function matchCozyMoment(list, { mood = 'Stressed', time = 15, budget = 30, items = '' }) {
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
    Stressed: 'Unclench your shoulders. This combo keeps things simple and soothing.',
    Bored: 'A little crunch, a little warmth, and something fun to unwind with.',
    Festive: 'Winter evenings were made for cozy flavours without the café bill.',
    Nostalgic: 'Simple comforts that feel like a warm evening from years ago.',
  };

  const parseMins = (str = '5 mins') => {
    const m = str.match(/\d+/);
    return m ? Number(m[0]) : 5;
  };

  const scoreItem = (hack) => {
    let score = 0;
    const text = `${hack.title} ${hack.description} ${(hack.steps || []).join(' ')}`.toLowerCase();
    const matched = keywords.filter((kw) => text.includes(kw));
    score += matched.length * 10;
    if (budget === 0 && hack.costInr === 0) score += 8;
    else if (hack.costInr <= budget) score += 4;
    else score -= 6;
    if (parseMins(hack.prepTime) <= time) score += 4;
    else score -= 3;
    if ((moodHints[mood] || []).some((h) => text.includes(h))) score += 5;
    return { hack, score, matched };
  };

  const pickBest = (type) => {
    const candidates = list
      .filter((h) => h.type === type)
      .map(scoreItem)
      .sort((a, b) => b.score - a.score);
    return candidates[0] || { hack: list[0], matched: [] };
  };

  const drink = pickBest('drink');
  const snack = pickBest('snack');
  const activity = pickBest('activity');
  const allMatched = [...new Set([...drink.matched, ...snack.matched, ...activity.matched])];

  return {
    drink: `${drink.hack.title} — ${drink.hack.description}`,
    snack: `${snack.hack.title} — ${snack.hack.description}`,
    activity: `${activity.hack.title} — ${activity.hack.description}`,
    estimatedCostInr:
      (drink.hack?.costInr || 0) +
      (snack.hack?.costInr || 0) +
      (activity.hack?.costInr || 0),
    vibeLine: vibeLines[mood] || 'Warm moments, crafted for your evening.',
    matchedNote:
      allMatched.length > 0
        ? `Matched your items: ${allMatched.join(', ')}`
        : `Tailored for ${mood.toLowerCase()} mood · ${time} mins · ${
            budget === 0 ? 'Free (₹0)' : `Under ₹${budget}`
          }`,
  };
}

// Health check (shows judges whether DynamoDB mode is active)
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Cozy Cup API',
    database: useDynamoDB ? 'AWS DynamoDB (SDK v3)' : 'In-Memory Fallback',
    table: TABLE_NAME,
  });
});

// GET all community hacks
app.get('/community', async (req, res) => {
  if (useDynamoDB) {
    try {
      const data = await docClient.send(new ScanCommand({ TableName: TABLE_NAME }));
      return res.json(data.Items || []);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
  res.json(memoryHacks);
});

// POST a new cozy hack
app.post('/community', async (req, res) => {
  const { title, type = 'drink', costInr = 0, prepTime = '5 mins', image, description, steps } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: 'title and description are required' });
  }
  const newItem = {
    id: String(Date.now()),
    title: String(title).trim(),
    type,
    costInr: Number(costInr) || 0,
    prepTime: prepTime || '5 mins',
    image: image || TYPE_IMAGES[type] || TYPE_IMAGES.drink,
    description: String(description).trim(),
    steps: Array.isArray(steps) && steps.length > 0 ? steps : [String(description).trim()],
    upvotes: 1,
  };

  if (useDynamoDB) {
    try {
      await docClient.send(new PutCommand({ TableName: TABLE_NAME, Item: newItem }));
      return res.status(201).json(newItem);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
  memoryHacks = [newItem, ...memoryHacks];
  res.status(201).json(newItem);
});

// POST upvote a hack
app.post('/upvote', async (req, res) => {
  const { id } = req.body;
  if (useDynamoDB) {
    try {
      const result = await docClient.send(
        new UpdateCommand({
          TableName: TABLE_NAME,
          Key: { id },
          UpdateExpression: 'SET upvotes = if_not_exists(upvotes, :zero) + :inc',
          ExpressionAttributeValues: { ':inc': 1, ':zero': 0 },
          ReturnValues: 'ALL_NEW',
        })
      );
      return res.json(result.Attributes);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }
  const item = memoryHacks.find((h) => h.id === id);
  if (!item) return res.status(404).json({ error: 'Hack not found' });
  item.upvotes = (item.upvotes || 0) + 1;
  res.json(item);
});

// POST brew a personalized combo
app.post('/brew', async (req, res) => {
  let list = memoryHacks;
  if (useDynamoDB) {
    try {
      const data = await docClient.send(new ScanCommand({ TableName: TABLE_NAME }));
      list = data.Items || memoryHacks;
    } catch {
      list = memoryHacks;
    }
  }
  res.json(matchCozyMoment(list, req.body || {}));
});

const PORT = process.env.PORT || 5000;
initDynamoDB().then(() => {
  app.listen(PORT, () => console.log(`Cozy Cup API running on port ${PORT}`));
});