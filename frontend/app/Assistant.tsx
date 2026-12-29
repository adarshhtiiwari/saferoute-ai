"use client";

import { useState } from "react";

export default function Assistant() {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setAnswer("Thinking…");
    try {
      const res = await fetch(
        `http://localhost:8000/ask?${new URLSearchParams({ question })}`
      );
      if (!res.ok) throw new Error();
      const data = await res.json();
      setAnswer(data.answer);
    } catch {
      setAnswer("Couldn't get an answer. Check the backend terminal for the error.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ marginTop: 24 }}>
      <h2>Ask SafeRoute</h2>
      <form onSubmit={ask}>
        <input aria-label="Question" placeholder="Ask about a trip" required
          value={question} onChange={(e) => setQuestion(e.target.value)} />
        <button disabled={busy}>Ask</button>
      </form>
      <p role="status" style={{ whiteSpace: "pre-wrap" }}>{answer}</p>
    </section>
  );
}
