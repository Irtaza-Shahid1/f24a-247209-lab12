const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();
app.use(cors());
app.use(express.json());

const roll = "247209";
const price = 49;

async function start() {
  const client = new MongoClient("mongodb://127.0.0.1:27017");
  await client.connect();

  const db = client.db("juicestall").collection("glasses");

  async function book() {
    const rows = await db.find().toArray();
    const sum = rows.reduce((a, b) => a + b.money, 0);
    return { roll, rows, sum };
  }

  app.get("/glasses", async (req, res) => {
    res.json(await book());
  });

  app.get("/glasses/:name", async (req, res) => {
    const row = await db.findOne({ name: req.params.name });

    if (!row)
      return res.status(404).json({
        roll, error: "That name is not at the stall."
      });

    res.json({ roll, ...row });
  });

  app.post("/glasses", async (req, res) => {
    const { name, glasses } = req.body;

    if (!name || !name.trim())
      return res.status(400).json({ roll, error: "Type a name." });

    if (!Number.isInteger(glasses) || glasses < 1)
      return res.status(400).json({ roll, error: "Type a number." });

    await db.insertOne({
      name: name.trim(), glasses, money: glasses * price
    });

    res.status(201).json(await book());
  });

  app.put("/glasses", async (req, res) => {
    const { name, glasses } = req.body;

    if (!name || !name.trim())
      return res.status(400).json({ roll, error: "Type a name." });

    if (!Number.isInteger(glasses) || glasses < 1)
      return res.status(400).json({ roll, error: "Type a number." });

    const result = await db.updateOne(
      { name: name.trim() },
      { $set: { glasses, money: glasses * price } }
    );

    if (!result.matchedCount)
      return res.status(404).json({
        roll, error: "That name is not at the stall."
      });

    res.json(await book());
  });

  app.delete("/glasses", async (req, res) => {
    const name = req.body.name;

    if (!name || !name.trim())
      return res.status(400).json({ roll, error: "Type a name." });

    const result = await db.deleteOne({ name: name.trim() });

    if (!result.deletedCount)
      return res.status(404).json({
        roll, error: "That name is not at the stall."
      });

    res.json(await book());
  });

  app.listen(3000, () => console.log("Server running on port 3000"));
}

start();