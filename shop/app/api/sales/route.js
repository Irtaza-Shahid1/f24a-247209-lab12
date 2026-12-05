import { MongoClient } from "mongodb";

const roll = "247209";
const price = 49;

const client = new MongoClient("mongodb://127.0.0.1:27017");

async function collection() {
  await client.connect();
  return client.db("juicestall").collection("glasses");
}

async function book() {
  const db = await collection();
  const rows = await db.find().toArray();
  const sum = rows.reduce((a, b) => a + b.money, 0);
  return { roll, rows, sum };
}

function error(message, status = 400) {
  return Response.json({ roll, error: message }, { status });
}

export async function GET() {
  return Response.json(await book());
}

export async function POST(request) {
  const { name, glasses } = await request.json();

  if (!name || !name.trim())
    return error("Type a name.");

  if (!Number.isInteger(glasses) || glasses < 1)
    return error("Type a number.");

  const db = await collection();

  await db.insertOne({
    name: name.trim(), glasses, money: glasses * price
  });

  return Response.json(await book(), { status: 201 });
}

export async function PUT(request) {
  const { name, glasses } = await request.json();

  if (!name || !name.trim())
    return error("Type a name.");

  if (!Number.isInteger(glasses) || glasses < 1)
    return error("Type a number.");

  const db = await collection();

  const result = await db.updateOne(
    { name: name.trim() },
    { $set: { glasses, money: glasses * price } }
  );

  if (!result.matchedCount)
    return error("That name is not at the stall.", 404);

  return Response.json(await book());
}

export async function DELETE(request) {
  const { name } = await request.json();

  if (!name || !name.trim())
    return error("Type a name.");

  const db = await collection();
  const result = await db.deleteOne({ name: name.trim() });

  if (!result.deletedCount)
    return error("That name is not at the stall.", 404);

  return Response.json(await book());
}