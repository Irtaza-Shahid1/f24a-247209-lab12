const { MongoClient } = require("mongodb");

async function seed() {
  const client = new MongoClient("mongodb://127.0.0.1:27017");
  await client.connect();

  const db = client.db("juicestall").collection("glasses");

  await db.deleteMany({});

  await db.insertMany([
    { name: "Hina", glasses: 2, money: 98 },
    { name: "Omar", glasses: 1, money: 49 },
    { name: "Sana", glasses: 3, money: 147 }
  ]);

  console.log("Morning book. Sum 294");
  await client.close();
}

seed();