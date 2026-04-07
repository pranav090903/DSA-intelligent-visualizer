"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export type ConceptItem = {
  name: string
  why: string
}

type ConceptVisualizerProps = {
  title: string
  description: string
  focusLabel: string
  items: ConceptItem[]
}

export default function ConceptVisualizer({ title, description, focusLabel, items }: ConceptVisualizerProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item, index) => (
          <Card key={`${item.name}-${index}`} className="border-slate-200">
            <CardHeader className="pb-3">
              <CardDescription className="text-xs uppercase tracking-[0.2em] text-slate-500">
                {focusLabel} {index + 1}
              </CardDescription>
              <CardTitle className="text-lg">{item.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{item.why}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
