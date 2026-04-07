import { useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, ChevronDown, ChevronUp, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ArrayPatternVisualizer, { type ArrayPatternKey } from "@/components/array-pattern-visualizer"
import StackVisualizer from "@/components/stack-visualizer"
import QueueVisualizer from "@/components/queue-visualizer"
import TreeVisualizer from "@/components/tree-visualizer"
import LinkedListVisualizer from "@/components/linked-list-visualizer"
import GraphVisualizer from "@/components/graph-visualizer"
import HeapVisualizer from "@/components/heap-visualizer"
import AIAssistant from "@/components/ai/assistant"
import { appConfig } from "@/config/app"
import { dsaCategories } from "@/data/dsa-categories"

const algorithmToTabMap: Record<string, string> = {
  "Binary Search": "array",
  "Breadth-First Search": "graph",
  "Depth-First Search": "graph",
  "Dynamic Programming": "array",
  Greedy: "array",
  "Hash Table": "array",
  Queue: "queue",
  "Sliding Window": "array",
  Stack: "stack",
  "Two Pointers": "array",
}

const predictorToArrayAlgorithm: Partial<Record<string, ArrayPatternKey>> = {
  "Binary Search": "binary-search",
  "Dynamic Programming": "kadane",
  Greedy: "greedy-scan",
  "Hash Table": "hashing",
  "Sliding Window": "sliding-window",
  "Two Pointers": "two-pointers",
}

type PredictionCandidate = {
  algorithm: string
  score: number | null
  percentage: number | null
}

type PredictionResult = {
  algorithm: string
  confidence: number | null
  confidenceScore: number | null
  margin: number | null
  candidates: PredictionCandidate[]
}

export default function App() {
  const [activeTab, setActiveTab] = useState<string | null>(null)
  const [showLanding, setShowLanding] = useState(true)
  const [showPredictor, setShowPredictor] = useState(false)
  const [input, setInput] = useState("")
  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [selectedArrayAlgorithm, setSelectedArrayAlgorithm] = useState<ArrayPatternKey>("binary-search")
  const [loading, setLoading] = useState(false)
  const [predictError, setPredictError] = useState<string | null>(null)
  const [predictionNote, setPredictionNote] = useState<string | null>(null)

  const autoVisualize = (algorithm: string) => {
    const nextTab = algorithmToTabMap[algorithm]

    if (!nextTab) {
      setActiveTab(null)
      setShowLanding(true)
      setPredictionNote(
        `Prediction "${algorithm}" is supported by the model, but this project does not have a dedicated visualizer for it yet.`,
      )
      return
    }

    setPredictionNote(null)
    if (nextTab === "array") {
      setSelectedArrayAlgorithm(predictorToArrayAlgorithm[algorithm] ?? "binary-search")
    }
    setActiveTab(nextTab)
    setShowLanding(false)
  }

  const predictAlgorithm = async () => {
    if (!input.trim()) return

    setLoading(true)
    setPredictError(null)
    setPredictionNote(null)

    try {
      const res = await fetch(appConfig.predictorApiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.detail || data.error || "Prediction failed.")
      }

      setPrediction({
        algorithm: data.algorithm,
        confidence: typeof data.confidence === "number" ? data.confidence : null,
        confidenceScore: typeof data.confidence_score === "number" ? data.confidence_score : null,
        margin: typeof data.margin === "number" ? data.margin : null,
        candidates: Array.isArray(data.candidates) ? data.candidates : [],
      })
      autoVisualize(data.algorithm)
    } catch (error) {
      const message = error instanceof Error ? error.message : "Prediction failed."
      setPredictError(message)
      setPrediction(null)
      setShowLanding(true)
      setActiveTab(null)
    } finally {
      setLoading(false)
    }
  }

  const handleVisualize = (id: string) => {
    setActiveTab(id)
    setShowLanding(false)
    setPredictionNote(null)
  }

  const handleBack = () => {
    setActiveTab(null)
    setShowLanding(true)
  }

  const displayPercent = (value: number | null) => {
    if (value === null) return "--"
    return `${Math.max(0, Math.min(100, Math.round(value)))}%`
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-white dark:from-gray-900 dark:to-gray-950">
      <div className="container mx-auto px-4 py-8">
        <motion.div className="mb-6 text-center">
          <h1 className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-4xl font-bold text-transparent">
            {appConfig.appName}
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Predict algorithms from natural language and visualize supported data structures interactively.
          </p>
        </motion.div>

        <div className="mx-auto mb-8 max-w-3xl space-y-3">
          <Button
            className="w-full"
            variant={showPredictor ? "outline" : "default"}
            onClick={() => setShowPredictor((prev) => !prev)}
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Predict Algorithm
            {showPredictor ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
          </Button>

          {showPredictor && (
            <div className="space-y-3 rounded-2xl border bg-white/80 p-4 shadow-sm backdrop-blur dark:bg-gray-900/60">
              <textarea
                className="w-full rounded border p-3"
                rows={4}
                placeholder="Describe a DSA problem..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />

              <Button className="w-full" onClick={predictAlgorithm} disabled={loading}>
                {loading ? "Predicting..." : "Run Prediction"}
              </Button>
            </div>
          )}

          {predictError && (
            <div className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">{predictError}</div>
          )}

          {prediction && (
            <div className="rounded-2xl border border-indigo-200 bg-white/90 p-4 shadow-sm dark:bg-gray-900/70">
              <div className="mb-4 flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Top Prediction</div>
                  <div className="text-xl font-semibold text-indigo-600">{prediction.algorithm}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-500 dark:text-gray-400">Confidence</div>
                  <div className="text-xl font-semibold">{displayPercent(prediction.confidenceScore)}</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-sm font-medium text-gray-600 dark:text-gray-300">Top 3 candidate algorithms</div>
                {prediction.candidates.map((candidate, index) => (
                  <div key={`${candidate.algorithm}-${index}`} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{candidate.algorithm}</span>
                      <span>{displayPercent(candidate.percentage)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500"
                        style={{ width: `${candidate.percentage ?? 0}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {predictionNote && (
            <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              {predictionNote}
            </div>
          )}
        </div>

        {showLanding ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {dsaCategories.map((item) => (
              <Card
                key={item.id}
                className="cursor-pointer transition hover:shadow-lg"
                onClick={() => handleVisualize(item.id)}
              >
                <CardHeader>
                  <CardTitle>{item.icon}</CardTitle>
                  <CardDescription className="text-lg font-semibold text-foreground">{item.title}</CardDescription>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">Top concepts</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.topAlgorithms.slice(0, 5).map((entry) => (
                      <span key={entry.name} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700">
                        {entry.name}
                      </span>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full">
                    Visualize <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="mb-8">
            <Button variant="outline" onClick={handleBack}>
              Back
            </Button>

            <Tabs value={activeTab || "array"} onValueChange={setActiveTab} className="mt-4">
              <TabsList className="grid grid-cols-4 md:grid-cols-7">
                <TabsTrigger value="array">Array</TabsTrigger>
                <TabsTrigger value="stack">Stack</TabsTrigger>
                <TabsTrigger value="queue">Queue</TabsTrigger>
                <TabsTrigger value="linkedlist">Linked List</TabsTrigger>
                <TabsTrigger value="tree">Tree</TabsTrigger>
                <TabsTrigger value="graph">Graph</TabsTrigger>
                <TabsTrigger value="heap">Heap</TabsTrigger>
              </TabsList>

              <TabsContent value="array" className="space-y-6">
                <ArrayPatternVisualizer
                  selectedAlgorithm={selectedArrayAlgorithm}
                  onSelectedAlgorithmChange={setSelectedArrayAlgorithm}
                />
              </TabsContent>
              <TabsContent value="stack">
                <StackVisualizer />
              </TabsContent>
              <TabsContent value="queue">
                <QueueVisualizer />
              </TabsContent>
              <TabsContent value="linkedlist">
                <LinkedListVisualizer />
              </TabsContent>
              <TabsContent value="tree">
                <TreeVisualizer />
              </TabsContent>
              <TabsContent value="graph">
                <GraphVisualizer />
              </TabsContent>
              <TabsContent value="heap">
                <HeapVisualizer />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>

      <AIAssistant />
    </div>
  )
}
