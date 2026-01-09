"use client";

import { useState } from "react";

type Props = {
  onPredict: (algorithm: string) => void;
};

export default function AlgorithmPredictor({ onPredict }: Props) {
  const [problem, setProblem] = useState("");
  const [loading, setLoading] = useState(false);

  const predictAlgorithm = async () => {
    if (!problem.trim()) return;

    setLoading(true);

    const res = await fetch("/api/predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: problem }),
    });

    const data = await res.json();
    onPredict(data.algorithm);
    setLoading(false);
  };

  return (
    <div className="p-4 border rounded-md space-y-3">
      <textarea
        className="w-full p-3 border rounded-md"
        rows={5}
        placeholder="Enter DSA problem statement..."
        value={problem}
        onChange={(e) => setProblem(e.target.value)}
      />

      <button
        onClick={predictAlgorithm}
        className="px-4 py-2 bg-green-600 text-white rounded-md"
      >
        {loading ? "Predicting..." : "Predict Algorithm"}
      </button>
    </div>
  );
}
