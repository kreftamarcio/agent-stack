"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

const mentionsConfig = {
  total: { label: "Menções", color: "var(--chart-1)" },
} satisfies ChartConfig

export function MentionsChart({
  data,
}: {
  data: Array<{ day: string; total: number }>
}) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Sem menções no período — rode a coleta.
      </p>
    )
  }
  return (
    <ChartContainer config={mentionsConfig} className="h-64 w-full">
      <AreaChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <defs>
          <linearGradient id="taco-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-total)" stopOpacity={0.22} />
            <stop offset="100%" stopColor="var(--color-total)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />
        <XAxis
          dataKey="day"
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: string) => v.slice(5)}
          fontSize={12}
        />
        <YAxis tickLine={false} axisLine={false} width={32} fontSize={12} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area
          type="monotone"
          dataKey="total"
          stroke="var(--color-total)"
          strokeWidth={2.5}
          fill="url(#taco-area)"
          dot={false}
          activeDot={{ r: 3, strokeWidth: 0, fill: "var(--color-total)" }}
          animationDuration={200}
          animationEasing="ease-out"
        />
      </AreaChart>
    </ChartContainer>
  )
}

const sentimentConfig = {
  positivo: { label: "Positivo", color: "#FF9900" },
  neutro: { label: "Neutro", color: "rgba(255,255,255,0.45)" },
  negativo: { label: "Negativo", color: "rgba(255,255,255,0.2)" },
} satisfies ChartConfig

export function SentimentChart({
  data,
}: {
  data: Array<{ vehicle: string; positivo: number; neutro: number; negativo: number }>
}) {
  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Sem análises ainda — rode a análise de IA.
      </p>
    )
  }
  return (
    <ChartContainer config={sentimentConfig} className="h-64 w-full">
      <BarChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} stroke="rgba(255,255,255,0.08)" strokeDasharray="2 4" />
        <XAxis
          dataKey="vehicle"
          tickLine={false}
          axisLine={false}
          fontSize={11}
          tickFormatter={(v: string) => (v.length > 10 ? `${v.slice(0, 10)}…` : v)}
        />
        <YAxis tickLine={false} axisLine={false} width={32} fontSize={12} allowDecimals={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar
          dataKey="positivo"
          stackId="s"
          fill="var(--color-positivo)"
          animationDuration={900}
          animationEasing="ease-out"
        />
        <Bar
          dataKey="neutro"
          stackId="s"
          fill="var(--color-neutro)"
          animationDuration={900}
          animationBegin={150}
          animationEasing="ease-out"
        />
        <Bar
          dataKey="negativo"
          stackId="s"
          fill="var(--color-negativo)"
          radius={[3, 3, 0, 0]}
          animationDuration={900}
          animationBegin={300}
          animationEasing="ease-out"
        />
      </BarChart>
    </ChartContainer>
  )
}
