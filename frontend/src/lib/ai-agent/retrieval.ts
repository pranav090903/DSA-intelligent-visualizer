import { dsaResponses, generateGenericResponse } from "@/lib/ai-agent/knowledge-base"

type ChatMessage = {
  role: "user" | "assistant"
  content: string
}

export type RetrievalSource = {
  topic: string
  score: number
}

type KnowledgeDoc = {
  topic: string
  aliases: string[]
  content: string
}

const aliasMap: Record<string, string[]> = {
  "breadth first search": ["bfs", "level order traversal"],
  "depth first search": ["dfs"],
  "binary search tree": ["bst"],
  "dynamic programming": ["dp", "memoization", "tabulation"],
  "hash table": ["hash map", "hashmap"],
  "quick sort": ["quicksort"],
  "merge sort": ["mergesort"],
  "insertion sort": ["insertionsort"],
  "selection sort": ["selectionsort"],
  "bubble sort": ["bubblesort"],
  "linked list": ["singly linked list", "doubly linked list"],
  "union find": ["disjoint set union", "dsu"],
  "kadane's algorithm": ["kadane", "maximum subarray"],
  "topological sort": ["topo sort", "kahn's algorithm"],
}

const stopWords = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "can",
  "do",
  "for",
  "from",
  "how",
  "i",
  "in",
  "is",
  "it",
  "me",
  "of",
  "on",
  "or",
  "the",
  "to",
  "what",
  "when",
  "where",
  "which",
  "why",
  "with",
  "would",
  "you",
])

const knowledgeBase: KnowledgeDoc[] = Object.entries(dsaResponses).map(([topic, content]) => ({
  topic,
  aliases: aliasMap[topic] ?? [],
  content,
}))

export function answerDsaQuestion(query: string, history: ChatMessage[] = []) {
  const retrievalContext = buildRetrievalContext(query, history)
  const sources = retrieveRelevantDocs(retrievalContext)

  if (sources.length === 0) {
    return {
      reply: generateGenericResponse(query),
      sources: [] as RetrievalSource[],
    }
  }

  const docs = sources
    .map((source) => knowledgeBase.find((doc) => doc.topic === source.topic))
    .filter((doc): doc is KnowledgeDoc => Boolean(doc))

  if (docs.length === 0) {
    return {
      reply: generateGenericResponse(query),
      sources: [] as RetrievalSource[],
    }
  }

  return {
    reply: formatAnswer(query, docs, sources),
    sources,
  }
}

function buildRetrievalContext(query: string, history: ChatMessage[]) {
  const currentQuery = expandAliases(query)
  const previousUserMessage = history
    .filter((message) => message.role === "user")
    .slice(0, -1)
    .pop()
    ?.content?.trim()

  const shouldUseHistory = needsFollowUpContext(currentQuery)

  return {
    currentQuery,
    historyQuery: shouldUseHistory && previousUserMessage ? expandAliases(previousUserMessage) : "",
  }
}

function retrieveRelevantDocs(
  context: {
    currentQuery: string
    historyQuery: string
  },
  limit = 3,
): RetrievalSource[] {
  const normalizedCurrentQuery = normalizeText(context.currentQuery)
  const normalizedHistoryQuery = normalizeText(context.historyQuery)
  const currentTokens = tokenize(normalizedCurrentQuery)
  const historyTokens = tokenize(normalizedHistoryQuery)

  const ranked = knowledgeBase
    .map((doc) => {
      const score = scoreDocument(doc, normalizedCurrentQuery, currentTokens, normalizedHistoryQuery, historyTokens)
      return { topic: doc.topic, score }
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)

  if (ranked.length === 0) {
    return []
  }

  const bestScore = ranked[0].score
  return ranked.filter((result) => result.score >= Math.max(2, bestScore * 0.35))
}

function scoreDocument(
  doc: KnowledgeDoc,
  normalizedCurrentQuery: string,
  currentTokens: string[],
  normalizedHistoryQuery: string,
  historyTokens: string[],
) {
  const normalizedTopic = normalizeText(doc.topic)
  const normalizedAliases = doc.aliases.map(normalizeText)
  const topicTokens = tokenize(normalizedTopic)
  const contentTokens = tokenize(normalizeText(doc.content))

  let score = 0

  if (normalizedCurrentQuery === normalizedTopic) {
    score += 20
  }

  if (normalizedCurrentQuery.includes(normalizedTopic)) {
    score += 12
  }

  for (const alias of normalizedAliases) {
    if (normalizedCurrentQuery === alias) {
      score += 18
    } else if (normalizedCurrentQuery.includes(alias)) {
      score += 10
    }
  }

  const matchedCurrentTopicTokens = topicTokens.filter((token) => currentTokens.includes(token)).length
  score += matchedCurrentTopicTokens * 4

  const matchedCurrentContentTokens = currentTokens.filter((token) => contentTokens.includes(token)).length
  score += Math.min(5, matchedCurrentContentTokens) * 0.8

  if (normalizedHistoryQuery) {
    if (normalizedHistoryQuery.includes(normalizedTopic)) {
      score += 2
    }

    for (const alias of normalizedAliases) {
      if (normalizedHistoryQuery.includes(alias)) {
        score += 1.5
      }
    }

    const matchedHistoryTokens = topicTokens.filter((token) => historyTokens.includes(token)).length
    score += matchedHistoryTokens * 0.75
  }

  if (hasComparisonIntent(normalizedCurrentQuery) && matchedCurrentTopicTokens >= 1) {
    score += 1
  }

  return Number(score.toFixed(2))
}

function formatAnswer(query: string, docs: KnowledgeDoc[], sources: RetrievalSource[]) {
  const normalizedQuery = normalizeText(query)
  const cleanedDocs = docs.map((doc) => ({
    ...doc,
    content: sanitizeText(doc.content),
  }))

  if (hasComparisonIntent(normalizedQuery) && cleanedDocs.length >= 2) {
    return formatComparisonAnswer(cleanedDocs.slice(0, 2), sources.slice(0, 2))
  }

  const primary = cleanedDocs[0]
  const relatedTopics = sources
    .slice(1)
    .map((source) => titleCase(source.topic))
    .join(", ")

  let response = primary.content.trim()
  response += `\n\nRetrieved topic: ${titleCase(primary.topic)}.`

  if (relatedTopics) {
    response += `\nRelated context used: ${relatedTopics}.`
  }

  return response
}

function formatComparisonAnswer(docs: KnowledgeDoc[], sources: RetrievalSource[]) {
  const [first, second] = docs
  const firstComplexity = extractSection(first.content, "Time Complexity")
  const secondComplexity = extractSection(second.content, "Time Complexity")
  const firstUseCases = extractSection(first.content, "Use Cases")
  const secondUseCases = extractSection(second.content, "Use Cases")

  const lines = [
    `Here's a grounded comparison between ${titleCase(first.topic)} and ${titleCase(second.topic)}:`,
    "",
    `${titleCase(first.topic)}: ${extractSummary(first.content)}`,
    firstComplexity ? `Time complexity: ${flattenSection(firstComplexity)}` : "",
    firstUseCases ? `Best fit: ${flattenSection(firstUseCases)}` : "",
    "",
    `${titleCase(second.topic)}: ${extractSummary(second.content)}`,
    secondComplexity ? `Time complexity: ${flattenSection(secondComplexity)}` : "",
    secondUseCases ? `Best fit: ${flattenSection(secondUseCases)}` : "",
    "",
    `Retrieved topics: ${sources.map((source) => titleCase(source.topic)).join(", ")}.`,
  ]

  return lines.filter(Boolean).join("\n")
}

function extractSummary(content: string) {
  return content.split("\n\n")[0].replace(/\*\*/g, "").trim()
}

function extractSection(content: string, heading: string) {
  const pattern = new RegExp(`\\*\\*${escapeRegExp(heading)}:?\\*\\*([\\s\\S]*?)(\\n\\n\\*\\*|$)`, "i")
  return content.match(pattern)?.[1]?.trim() ?? ""
}

function flattenSection(section: string) {
  return section
    .split("\n")
    .map((line) => line.replace(/^- /, "").trim())
    .filter(Boolean)
    .join(" ")
}

function expandAliases(text: string) {
  let expanded = ` ${normalizeText(text)} `

  for (const [topic, aliases] of Object.entries(aliasMap)) {
    for (const alias of aliases) {
      const normalizedAlias = normalizeText(alias)
      if (expanded.includes(` ${normalizedAlias} `) && !expanded.includes(` ${topic} `)) {
        expanded += ` ${topic} `
      }
    }
  }

  return expanded.trim()
}

function needsFollowUpContext(query: string) {
  const tokens = tokenize(query)
  if (tokens.length <= 2) {
    return true
  }

  return ["it", "that", "this", "they", "them", "its", "their", "compare", "difference"].some((keyword) =>
    query.includes(keyword),
  )
}

function normalizeText(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

function tokenize(text: string) {
  return normalizeText(text)
    .split(" ")
    .filter((token) => token && !stopWords.has(token))
}

function hasComparisonIntent(query: string) {
  return ["compare", "difference", "vs", "versus", "better"].some((keyword) => query.includes(keyword))
}

function sanitizeText(text: string) {
  return text
    .replace(/Â²/g, "^2")
    .replace(/Â/g, "")
    .replace(/â†’/g, "->")
    .replace(/â‰ˆ/g, "~")
    .replace(/Î±/g, "alpha")
    .replace(/â€™/g, "'")
}

function titleCase(text: string) {
  return text.replace(/\b\w/g, (char) => char.toUpperCase())
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}
