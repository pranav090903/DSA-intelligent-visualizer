"use client"

import { useEffect, useMemo, useState } from "react"
import { Pause, Play, RotateCcw, StepForward } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { toast } from "@/components/ui/use-toast"

export type ArrayPatternKey =
  | "binary-search"
  | "two-pointers"
  | "sliding-window"
  | "prefix-sum"
  | "kadane"
  | "hashing"
  | "merge-intervals"
  | "monotonic-stack"
  | "monotonic-queue"
  | "greedy-scan"

type Step = {
  array: number[]
  message: string
  highlightLine: number
  activeIndices?: number[]
  left?: number
  right?: number
  mid?: number
  window?: [number, number]
  result?: string
  auxLabel?: string
  auxValues?: string[]
  intervals?: [number, number][]
}

type PatternDefinition = {
  label: string
  code: string[]
  buildSteps: (array: number[]) => Step[]
}

const patternDefinitions: Record<ArrayPatternKey, PatternDefinition> = {
  "binary-search": {
    label: "Binary Search",
    code: [
      "function binarySearch(arr, target) {",
      "  let left = 0;",
      "  let right = arr.length - 1;",
      "  while (left <= right) {",
      "    const mid = Math.floor((left + right) / 2);",
      "    if (arr[mid] === target) return mid;",
      "    if (arr[mid] < target) left = mid + 1;",
      "    else right = mid - 1;",
      "  }",
      "  return -1;",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array].sort((a, b) => a - b)
      const target = arr[Math.floor(arr.length / 2)]
      const steps: Step[] = []
      let left = 0
      let right = arr.length - 1

      while (left <= right) {
        const mid = Math.floor((left + right) / 2)
        steps.push({
          array: arr,
          left,
          right,
          mid,
          activeIndices: [mid],
          highlightLine: 4,
          message: `Check the middle value ${arr[mid]} for target ${target}.`,
          result: `Search range: [${left}, ${right}]`,
        })

        if (arr[mid] === target) {
          steps.push({
            array: arr,
            left,
            right,
            mid,
            activeIndices: [mid],
            highlightLine: 5,
            message: "Target found at the middle index.",
            result: `Answer index: ${mid}`,
          })
          break
        }

        if (arr[mid] < target) {
          left = mid + 1
          steps.push({
            array: arr,
            left,
            right,
            mid,
            activeIndices: [mid],
            highlightLine: 6,
            message: "Middle is too small, so move left boundary rightward.",
          })
        } else {
          right = mid - 1
          steps.push({
            array: arr,
            left,
            right,
            mid,
            activeIndices: [mid],
            highlightLine: 7,
            message: "Middle is too large, so move right boundary leftward.",
          })
        }
      }

      return steps
    },
  },
  "two-pointers": {
    label: "Two Pointers",
    code: [
      "function twoPointers(arr, target) {",
      "  let left = 0;",
      "  let right = arr.length - 1;",
      "  while (left < right) {",
      "    const sum = arr[left] + arr[right];",
      "    if (sum === target) return [left, right];",
      "    if (sum < target) left++;",
      "    else right--;",
      "  }",
      "  return [-1, -1];",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array].sort((a, b) => a - b)
      const target = arr[0] + arr[arr.length - 1]
      const steps: Step[] = []
      let left = 0
      let right = arr.length - 1

      while (left < right) {
        const sum = arr[left] + arr[right]
        steps.push({
          array: arr,
          left,
          right,
          activeIndices: [left, right],
          highlightLine: 4,
          message: `Compare ${arr[left]} + ${arr[right]} = ${sum} against target ${target}.`,
        })

        if (sum === target) {
          steps.push({
            array: arr,
            left,
            right,
            activeIndices: [left, right],
            highlightLine: 5,
            message: "Pointer pair matches the target sum.",
            result: `Pair found: ${arr[left]} and ${arr[right]}`,
          })
          break
        }

        if (sum < target) {
          left += 1
          steps.push({
            array: arr,
            left,
            right,
            activeIndices: [left],
            highlightLine: 6,
            message: "Sum is too small, so advance the left pointer.",
          })
        } else {
          right -= 1
          steps.push({
            array: arr,
            left,
            right,
            activeIndices: [right],
            highlightLine: 7,
            message: "Sum is too large, so decrease the right pointer.",
          })
        }
      }

      return steps
    },
  },
  "sliding-window": {
    label: "Sliding Window",
    code: [
      "function maxWindowSum(arr, k) {",
      "  let windowSum = 0;",
      "  for (let i = 0; i < k; i++) windowSum += arr[i];",
      "  let best = windowSum;",
      "  for (let end = k; end < arr.length; end++) {",
      "    windowSum += arr[end] - arr[end - k];",
      "    best = Math.max(best, windowSum);",
      "  }",
      "  return best;",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array]
      const k = Math.min(3, arr.length)
      const steps: Step[] = []
      let windowSum = 0

      for (let i = 0; i < k; i++) windowSum += arr[i]
      let best = windowSum
      steps.push({
        array: arr,
        window: [0, k - 1],
        activeIndices: Array.from({ length: k }, (_, index) => index),
        highlightLine: 3,
        message: `Initialize first window with sum ${windowSum}.`,
        result: `Best so far: ${best}`,
      })

      for (let end = k; end < arr.length; end++) {
        windowSum += arr[end] - arr[end - k]
        best = Math.max(best, windowSum)
        steps.push({
          array: arr,
          window: [end - k + 1, end],
          activeIndices: Array.from({ length: k }, (_, index) => end - k + 1 + index),
          highlightLine: 5,
          message: `Add ${arr[end]}, remove ${arr[end - k]}, new sum = ${windowSum}.`,
          result: `Best so far: ${best}`,
        })
      }

      return steps
    },
  },
  "prefix-sum": {
    label: "Prefix Sum",
    code: [
      "function rangeSum(arr, left, right) {",
      "  const prefix = [0];",
      "  for (const value of arr) {",
      "    prefix.push(prefix[prefix.length - 1] + value);",
      "  }",
      "  return prefix[right + 1] - prefix[left];",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array]
      const prefix = [0]
      const steps: Step[] = []

      for (let i = 0; i < arr.length; i++) {
        prefix.push(prefix[prefix.length - 1] + arr[i])
        steps.push({
          array: arr,
          activeIndices: [i],
          highlightLine: 3,
          message: `Build prefix sum at index ${i}.`,
          auxLabel: "Prefix",
          auxValues: prefix.map(String),
        })
      }

      const left = 1
      const right = Math.min(arr.length - 1, 3)
      steps.push({
        array: arr,
        window: [left, right],
        activeIndices: Array.from({ length: right - left + 1 }, (_, index) => left + index),
        highlightLine: 5,
        message: "Answer the range query using prefix differences.",
        auxLabel: "Prefix",
        auxValues: prefix.map(String),
        result: `Range sum [${left}, ${right}] = ${prefix[right + 1] - prefix[left]}`,
      })

      return steps
    },
  },
  kadane: {
    label: "Kadane's Algorithm",
    code: [
      "function kadane(arr) {",
      "  let current = arr[0];",
      "  let best = arr[0];",
      "  for (let i = 1; i < arr.length; i++) {",
      "    current = Math.max(arr[i], current + arr[i]);",
      "    best = Math.max(best, current);",
      "  }",
      "  return best;",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array]
      const steps: Step[] = []
      let current = arr[0]
      let best = arr[0]

      steps.push({
        array: arr,
        activeIndices: [0],
        highlightLine: 2,
        message: "Start from the first value.",
        result: `current = ${current}, best = ${best}`,
      })

      for (let i = 1; i < arr.length; i++) {
        current = Math.max(arr[i], current + arr[i])
        best = Math.max(best, current)
        steps.push({
          array: arr,
          activeIndices: [i],
          highlightLine: 4,
          message: `Decide whether to extend the current subarray or restart at ${arr[i]}.`,
          result: `current = ${current}, best = ${best}`,
        })
      }

      return steps
    },
  },
  hashing: {
    label: "Hash Table",
    code: [
      "function twoSum(arr, target) {",
      "  const seen = new Map();",
      "  for (let i = 0; i < arr.length; i++) {",
      "    const complement = target - arr[i];",
      "    if (seen.has(complement)) return [seen.get(complement), i];",
      "    seen.set(arr[i], i);",
      "  }",
      "  return [-1, -1];",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array]
      const target = arr[0] + arr[1]
      const seen = new Map<number, number>()
      const steps: Step[] = []

      for (let i = 0; i < arr.length; i++) {
        const complement = target - arr[i]
        steps.push({
          array: arr,
          activeIndices: [i],
          highlightLine: 3,
          message: `Need complement ${complement} for value ${arr[i]}.`,
          auxLabel: "Seen Map",
          auxValues: Array.from(seen.entries()).map(([value, index]) => `${value} -> ${index}`),
        })

        if (seen.has(complement)) {
          steps.push({
            array: arr,
            activeIndices: [seen.get(complement) ?? 0, i],
            highlightLine: 4,
            message: "Complement found in the hash map.",
            auxLabel: "Seen Map",
            auxValues: Array.from(seen.entries()).map(([value, index]) => `${value} -> ${index}`),
            result: `Indices found: [${seen.get(complement)}, ${i}]`,
          })
          break
        }

        seen.set(arr[i], i)
        steps.push({
          array: arr,
          activeIndices: [i],
          highlightLine: 5,
          message: `Store ${arr[i]} in the map for later lookups.`,
          auxLabel: "Seen Map",
          auxValues: Array.from(seen.entries()).map(([value, index]) => `${value} -> ${index}`),
        })
      }

      return steps
    },
  },
  "merge-intervals": {
    label: "Merge Intervals",
    code: [
      "function mergeIntervals(intervals) {",
      "  intervals.sort((a, b) => a[0] - b[0]);",
      "  const merged = [intervals[0]];",
      "  for (const current of intervals.slice(1)) {",
      "    const last = merged[merged.length - 1];",
      "    if (current[0] <= last[1]) last[1] = Math.max(last[1], current[1]);",
      "    else merged.push(current);",
      "  }",
      "  return merged;",
      "}",
    ],
    buildSteps: (array) => {
      const usable = array.length % 2 === 0 ? array : array.slice(0, -1)
      const intervals: [number, number][] = []
      for (let i = 0; i < usable.length; i += 2) {
        intervals.push([Math.min(usable[i], usable[i + 1]), Math.max(usable[i], usable[i + 1])])
      }

      const sorted = intervals.sort((a, b) => a[0] - b[0])
      const steps: Step[] = [
        {
          array,
          intervals: sorted.map((interval) => [...interval] as [number, number]),
          highlightLine: 1,
          message: "Sort intervals by starting point.",
        },
      ]

      const merged: [number, number][] = [[...sorted[0]]]
      for (const current of sorted.slice(1)) {
        const last = merged[merged.length - 1]
        if (current[0] <= last[1]) {
          last[1] = Math.max(last[1], current[1])
          steps.push({
            array,
            intervals: merged.map((interval) => [...interval] as [number, number]),
            highlightLine: 5,
            message: `Merge overlapping interval [${current[0]}, ${current[1]}].`,
          })
        } else {
          merged.push([...current])
          steps.push({
            array,
            intervals: merged.map((interval) => [...interval] as [number, number]),
            highlightLine: 6,
            message: `No overlap, so push interval [${current[0]}, ${current[1]}].`,
          })
        }
      }

      steps.push({
        array,
        intervals: merged.map((interval) => [...interval] as [number, number]),
        highlightLine: 8,
        message: "All intervals processed.",
        result: `Merged count: ${merged.length}`,
      })

      return steps
    },
  },
  "monotonic-stack": {
    label: "Monotonic Stack",
    code: [
      "function nextGreater(arr) {",
      "  const stack = [];",
      "  for (let i = arr.length - 1; i >= 0; i--) {",
      "    while (stack.length && stack[stack.length - 1] <= arr[i]) stack.pop();",
      "    const answer = stack.length ? stack[stack.length - 1] : -1;",
      "    stack.push(arr[i]);",
      "  }",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array]
      const stack: number[] = []
      const steps: Step[] = []

      for (let i = arr.length - 1; i >= 0; i--) {
        while (stack.length && stack[stack.length - 1] <= arr[i]) {
          stack.pop()
        }

        steps.push({
          array: arr,
          activeIndices: [i],
          highlightLine: 4,
          message: `Next greater for ${arr[i]} is ${stack[stack.length - 1] ?? -1}.`,
          auxLabel: "Stack",
          auxValues: [...stack].reverse().map(String),
        })

        stack.push(arr[i])
        steps.push({
          array: arr,
          activeIndices: [i],
          highlightLine: 5,
          message: `Push ${arr[i]} to preserve monotonic order.`,
          auxLabel: "Stack",
          auxValues: [...stack].reverse().map(String),
        })
      }

      return steps.reverse()
    },
  },
  "monotonic-queue": {
    label: "Monotonic Queue",
    code: [
      "function windowMaximum(arr, k) {",
      "  const deque = [];",
      "  for (let i = 0; i < arr.length; i++) {",
      "    while (deque.length && deque[0] <= i - k) deque.shift();",
      "    while (deque.length && arr[deque[deque.length - 1]] <= arr[i]) deque.pop();",
      "    deque.push(i);",
      "    if (i >= k - 1) output.push(arr[deque[0]]);",
      "  }",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array]
      const k = Math.min(3, arr.length)
      const deque: number[] = []
      const steps: Step[] = []

      for (let i = 0; i < arr.length; i++) {
        while (deque.length && deque[0] <= i - k) deque.shift()
        while (deque.length && arr[deque[deque.length - 1]] <= arr[i]) deque.pop()
        deque.push(i)

        steps.push({
          array: arr,
          window: [Math.max(0, i - k + 1), i],
          activeIndices: [i, deque[0]],
          highlightLine: 5,
          message: `Maintain deque candidates after reading ${arr[i]}.`,
          auxLabel: "Deque",
          auxValues: deque.map((index) => `${arr[index]}@${index}`),
          result: i >= k - 1 ? `Window max = ${arr[deque[0]]}` : undefined,
        })
      }

      return steps
    },
  },
  "greedy-scan": {
    label: "Greedy Scan",
    code: [
      "function canReachEnd(arr) {",
      "  let farthest = 0;",
      "  for (let i = 0; i < arr.length; i++) {",
      "    if (i > farthest) return false;",
      "    farthest = Math.max(farthest, i + arr[i]);",
      "  }",
      "  return true;",
      "}",
    ],
    buildSteps: (array) => {
      const arr = [...array].map((value) => Math.max(0, value))
      const steps: Step[] = []
      let farthest = 0

      for (let i = 0; i < arr.length; i++) {
        if (i > farthest) {
          steps.push({
            array: arr,
            activeIndices: [i],
            highlightLine: 3,
            message: `Index ${i} is beyond farthest reach ${farthest}.`,
            result: "Cannot reach the end.",
          })
          break
        }

        farthest = Math.max(farthest, i + arr[i])
        steps.push({
          array: arr,
          activeIndices: [i],
          highlightLine: 4,
          message: `At index ${i}, extend farthest reachable position to ${farthest}.`,
          result: farthest >= arr.length - 1 ? "End is reachable." : undefined,
        })
      }

      return steps
    },
  },
}

type ArrayPatternVisualizerProps = {
  selectedAlgorithm?: ArrayPatternKey
  onSelectedAlgorithmChange?: (value: ArrayPatternKey) => void
}

export default function ArrayPatternVisualizer({
  selectedAlgorithm = "binary-search",
  onSelectedAlgorithmChange,
}: ArrayPatternVisualizerProps) {
  const [algorithm, setAlgorithm] = useState<ArrayPatternKey>(selectedAlgorithm)
  const [array, setArray] = useState<number[]>([])
  const [inputValue, setInputValue] = useState("")
  const [steps, setSteps] = useState<Step[]>([])
  const [currentStep, setCurrentStep] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [animationSpeed, setAnimationSpeed] = useState(50)

  const definition = useMemo(() => patternDefinitions[algorithm], [algorithm])
  const activeStep = steps[currentStep] ?? null

  const generateArray = () => {
    const nextArray = Array.from({ length: 8 }, () => Math.floor(Math.random() * 90) + 5)
    setArray(nextArray)
    setInputValue(nextArray.join(", "))
    setSteps([])
    setCurrentStep(0)
    setIsAnimating(false)
  }

  useEffect(() => {
    generateArray()
  }, [])

  useEffect(() => {
    setAlgorithm(selectedAlgorithm)
  }, [selectedAlgorithm])

  useEffect(() => {
    if (!isAnimating || currentStep >= steps.length - 1) return

    const timer = setTimeout(() => {
      setCurrentStep((step) => Math.min(step + 1, steps.length - 1))
    }, 1000 - animationSpeed * 8)

    return () => clearTimeout(timer)
  }, [animationSpeed, currentStep, isAnimating, steps.length])

  const parseUserArray = () => {
    try {
      const values = inputValue
        .split(",")
        .map((value) => Number.parseInt(value.trim(), 10))
        .filter((value) => !Number.isNaN(value))

      if (values.length < 2) {
        throw new Error("Please enter at least two valid comma-separated numbers.")
      }

      setArray(values)
      setSteps([])
      setCurrentStep(0)
      setIsAnimating(false)
    } catch (error) {
      toast({
        title: "Invalid input",
        description: error instanceof Error ? error.message : "Please enter valid numbers.",
        variant: "destructive",
      })
    }
  }

  const startVisualization = () => {
    if (array.length < 2) {
      toast({
        title: "Array required",
        description: "Please generate or enter at least two numbers before starting.",
        variant: "destructive",
      })
      return
    }

    const nextSteps = definition.buildSteps(array)
    setSteps(nextSteps)
    setCurrentStep(0)
    setIsAnimating(true)
  }

  const handleAlgorithmChange = (value: string) => {
    const next = value as ArrayPatternKey
    setAlgorithm(next)
    onSelectedAlgorithmChange?.(next)
    setSteps([])
    setCurrentStep(0)
    setIsAnimating(false)
  }

  const displayedArray = activeStep?.array ?? array
  const highlighted = new Set(activeStep?.activeIndices ?? [])

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row">
        <div className="flex gap-2">
          <Select value={algorithm} onValueChange={handleAlgorithmChange}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Select Algorithm" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(patternDefinitions).map(([key, value]) => (
                <SelectItem key={key} value={key}>
                  {value.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={generateArray}>Random Array</Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsAnimating((value) => !value)}
            disabled={steps.length === 0 || currentStep >= steps.length - 1}
          >
            {isAnimating ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentStep((step) => Math.min(step + 1, steps.length - 1))}
            disabled={steps.length === 0 || currentStep >= steps.length - 1}
          >
            <StepForward className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              setCurrentStep(0)
              setIsAnimating(false)
            }}
            disabled={steps.length === 0}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-sm">Speed:</span>
            <Slider
              value={[animationSpeed]}
              onValueChange={(value) => setAnimationSpeed(value[0])}
              min={1}
              max={100}
              step={1}
              className="w-24"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-4 md:flex-row">
          <Input
            type="text"
            placeholder="Enter comma-separated numbers (e.g., 64, 34, 25, 12, 22, 11, 90)"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            className="flex-grow"
          />
          <Button onClick={parseUserArray}>Set Array</Button>
        </div>

        <div className="flex justify-center">
          <Button onClick={startVisualization}>Start Visualization</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-md border bg-muted/20 p-4 min-h-[420px]">
          <div className="flex flex-wrap items-center justify-center gap-4">
            {displayedArray.map((value, index) => {
              const inWindow = activeStep?.window && index >= activeStep.window[0] && index <= activeStep.window[1]
              const isMid = activeStep?.mid === index
              return (
                <div key={`${value}-${index}`} className="space-y-1 text-center">
                  <div className="text-xs text-slate-500">#{index}</div>
                  <div
                    className={[
                      "flex h-16 w-16 items-center justify-center rounded-md border-2 text-lg font-medium",
                      isMid ? "border-amber-500 bg-amber-100 dark:bg-amber-900/30" : "",
                      inWindow ? "border-cyan-500 bg-cyan-100 dark:bg-cyan-900/30" : "",
                      highlighted.has(index) ? "border-indigo-500 bg-indigo-100 dark:bg-indigo-900/30" : "",
                      !isMid && !inWindow && !highlighted.has(index) ? "border-muted-foreground/20 bg-card" : "",
                    ].join(" ")}
                  >
                    {value}
                  </div>
                </div>
              )
            })}
          </div>

          {activeStep?.intervals && (
            <div className="flex flex-wrap gap-3">
              {activeStep.intervals.map((interval, index) => (
                <div
                  key={`${interval[0]}-${interval[1]}-${index}`}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm"
                >
                  [{interval[0]}, {interval[1]}]
                </div>
              ))}
            </div>
          )}

          <div className="rounded-md bg-white p-4 text-sm text-slate-700 dark:bg-gray-900">
            {activeStep?.message ?? "Set your own data, choose an algorithm from the dropdown, and start the visualization."}
          </div>

          {activeStep?.result && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
              {activeStep.result}
            </div>
          )}

          {activeStep?.auxLabel && (
            <div className="rounded-md border bg-white p-4 dark:bg-gray-900">
              <div className="mb-2 text-sm font-medium">{activeStep.auxLabel}</div>
              <div className="flex flex-wrap gap-2">
                {(activeStep.auxValues ?? []).length === 0 ? (
                  <div className="text-sm text-muted-foreground">No auxiliary state yet.</div>
                ) : (
                  activeStep.auxValues?.map((value, index) => (
                    <div key={`${value}-${index}`} className="rounded-md border px-3 py-2 text-sm">
                      {value}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Algorithm Code</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[360px] overflow-auto rounded-md bg-muted p-4 font-mono text-sm">
              {definition.code.map((line, index) => (
                <div
                  key={index}
                  className={`${activeStep?.highlightLine === index ? "bg-yellow-100 dark:bg-yellow-900/30" : ""} px-2 py-0.5`}
                >
                  {line}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4">
        <h3 className="mb-2 font-medium">Color Legend:</h3>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-1">
            <div className="h-4 w-4 rounded-sm border border-muted-foreground/20 bg-card" />
            <span className="text-sm">Default</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-4 w-4 rounded-sm border border-indigo-500 bg-indigo-100" />
            <span className="text-sm">Active</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-4 w-4 rounded-sm border border-amber-500 bg-amber-100" />
            <span className="text-sm">Mid / Focus</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-4 w-4 rounded-sm border border-cyan-500 bg-cyan-100" />
            <span className="text-sm">Window / Range</span>
          </div>
        </div>
      </div>
    </div>
  )
}
