import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);
const TABLE_NAME = "CozyHacks";

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

const COMBOS = [
  {
    drink: "Adrak Chai — Boil water, crushed ginger, tea leaves, and milk for 4 mins.",
    snack: "Butter-Sugar Toast — Crisp bread in a pan with butter and a dash of cinnamon.",
    activity: "Put your phone on silent and doodle or journal 3 good things from this week.",
    estimatedCostInr: 20,
    vibeLine: "You do not need a fancy cafe to feel warm and taken care of tonight.",
  },
  {
    drink: "Instant Hot Cocoa — Warm milk + coffee powder + cocoa + a pinch of salt.",
    snack: "Roasted Peanut Chaat — Peanuts, chopped onion, lime, and chaat masala.",
    activity: "Pick one nostalgic comfort song and stretch your shoulders for 5 minutes.",
    estimatedCostInr: 35,
    vibeLine: "Slow down—your only job for the next few minutes is to stay cozy.",
  },
  {
    drink: "Lemon Honey Ginger Water — Hot water, crushed ginger, lemon squeeze, and honey.",
    snack: "Warm Banana Oats — Mash a banana into quick oats with a pinch of elaichi.",
    activity: "Sit by the window wrapped in a shawl and just watch the evening wind down.",
    estimatedCostInr: 15,
    vibeLine: "Simple, warm, and kind to your wallet—just the way winter should be.",
  },
];

export const handler = async (event) => {
  const method = event.requestContext?.http?.method || event.httpMethod;
  const path = event.rawPath || event.path || "";

  if (method === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  try {
    // GET /community — Fetch all hacks from DynamoDB
    if (method === "GET" && path.endsWith("/community")) {
      const data = await docClient.send(new ScanCommand({ TableName: TABLE_NAME }));
      const sorted = (data.Items || []).sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(sorted),
      };
    }

    // POST /community — Add a new cozy hack to DynamoDB
    if (method === "POST" && path.endsWith("/community")) {
      const body = JSON.parse(event.body || "{}");
      const newItem = {
        id: String(Date.now()),
        title: (body.title || "").trim(),
        type: body.type || "drink",
        costInr: Number(body.costInr) || 0,
        description: (body.description || "").trim(),
        upvotes: 1,
      };
      await docClient.send(
        new PutCommand({ TableName: TABLE_NAME, Item: newItem })
      );
      return {
        statusCode: 201,
        headers,
        body: JSON.stringify(newItem),
      };
    }

    // POST /upvote — Increment upvote count for a hack
    if (method === "POST" && path.endsWith("/upvote")) {
      const { id } = JSON.parse(event.body || "{}");
      const result = await docClient.send(
        new UpdateCommand({
          TableName: TABLE_NAME,
          Key: { id: String(id) },
          UpdateExpression: "SET upvotes = if_not_exists(upvotes, :zero) + :inc",
          ExpressionAttributeValues: { ":inc": 1, ":zero": 0 },
          ReturnValues: "ALL_NEW",
        })
      );
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(result.Attributes),
      };
    }

    // POST /brew — Return a personalized cozy combo
    if (method === "POST" && path.endsWith("/brew")) {
      const { budget = 30, mood = "Stressed", time = 15, items = "" } = JSON.parse(
        event.body || "{}"
      );
      const picked = COMBOS[Math.floor(Math.random() * COMBOS.length)];
      const combo = {
        ...picked,
        estimatedCostInr: Math.min(picked.estimatedCostInr, Number(budget) === 0 ? 0 : Number(budget)),
        meta: { mood, time, items },
      };
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(combo),
      };
    }

    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: "Route not found" }),
    };
  } catch (err) {
    console.error(err);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};