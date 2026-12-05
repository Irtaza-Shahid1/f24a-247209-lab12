
import { useState, useEffect } from "react";

const URL = "http://localhost:3000/glasses";

export default function Shop() {
  const [book, setBook] = useState(null);
  const [name, setName] = useState("");
  const [count, setCount] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    fetch(URL)
      .then(r => r.json())
      .then(setBook);
  }, []);

  async function getOne() {
    if (!name.trim()) {
      setNote("Type a name.");
      return;
    }

    const res = await fetch(URL + "/" + encodeURIComponent(name.trim()));
    const data = await res.json();

    setNote(data.error ||
      `${data.name}: ${data.glasses} glasses. ${data.money}`);
  }

  async function send(method) {
    const res = await fetch(URL, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        glasses: Number(count)
      })
    });

    const data = await res.json();

    if (data.error) {
      setNote(data.error);
      return;
    }

    setBook(data);
    setNote("");
    setName("");
    setCount("");
  }

  if (!book) return <p>Loading...</p>;

  return (
    <main style={{ fontFamily: "Segoe UI, sans-serif", fontSize: 24 }}>
      <h1>The juice stall</h1>
      <p>Roll: {book.roll}</p>
      <p>Price per glass: 49</p>

      <ul>
        {book.rows.map(row => (
          <li key={row._id}>
            {row.name} - {row.glasses} glasses - {row.money}
          </li>
        ))}
      </ul>

      <h2 style={{ color: "steelblue" }}>
        Money {book.sum}
      </h2>

      <p>{note}</p>

      <input placeholder="Name" value={name}
        onChange={e => setName(e.target.value)} />

      <input placeholder="Glasses" value={count}
        onChange={e => setCount(e.target.value)} />

      <button onClick={getOne}>Get</button>
      <button onClick={() => send("POST")}>Add</button>
      <button onClick={() => send("PUT")}>Change</button>
      <button onClick={() => send("DELETE")}>Remove</button>
    </main>
  );
}