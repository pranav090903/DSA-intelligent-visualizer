"use client";

import { useState } from "react";

export default function AlgorithmPredictor({ onPredict }: { onPredict: (algo: string) => void }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const predict = async () => {
    if (!text.trim()) return;
    setLoading(true);

    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await res.json();
    onPredict(data.algorithm);
    setLoading(false);
  };

  return (
    <div className="p-3 border rounded space-y-3">
      <textarea
        className="border rounded p-2 w-full"
        rows={4}
        placeholder="Enter DSA problem..."
        value={text}
        onChange={e => setText(e.target.value)}
      />

      <button
        onClick={predict}
        className="bg-blue-600 text-white px-3 py-2 rounded w-full"
      >
        {loading ? "Predicting..." : "Predict Algorithm"}
      </button>
    </div>
  );
}
