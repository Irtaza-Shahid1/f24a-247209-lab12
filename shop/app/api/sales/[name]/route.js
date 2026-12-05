import { MongoClient } from "mongodb";

const client = new MongoClient("mongodb://127.0.0.1:27017");

export async function GET(request, context) {
  const { name } = await context.params;

  await client.connect();

  const db = client.db("juicestall").collection("glasses");
  const row = await db.findOne({ name });

  if (!row)
    return Response.json({
      roll: "247209",
      error: "That name is not at the stall."
    }, { status: 404 });

  return Response.json({ roll: "247209", ...row });
}