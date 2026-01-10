"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"

export default function PredictPage() {
  const [text, setText] = useState("")
  const [algorithm, setAlgorithm] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handlePredict = async () => {
    if (!text.trim()) return
    setLoading(true)

    const res = await fetch("/api/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    })

    const data = await res.json()
    setAlgorithm(data.algorithm)
    setLoading(false)
  }

  return (
    <div className="min-h-screen p-6 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">Algorithm Predictor</h1>

      <textarea
        className="w-full border rounded p-3 mb-3"
        rows={5}
        placeholder="Enter DSA problem description..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <Button onClick={handlePredict} className="w-full mb-4">
        {loading ? "Predicting..." : "Predict Algorithm"}
      </Button>

      {algorithm && (
        <div className="p-4 border rounded bg-gray-50 text-lg">
          <strong>Predicted Algorithm:</strong> {algorithm}
        </div>
      )}

      <div className="mt-6">
        <Button variant="outline" onClick={() => window.location.href = "/"}>
          ← Back to Visualizer
        </Button>
      </div>
    </div>
  )
}
