import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { formatPaise } from '@maison-ora/shared'
import { salesQuery } from '@/features/people/people'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const config = { revenue: { label: 'Sales', color: 'var(--brand)' } } satisfies ChartConfig

const shortDate = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' })
const fullDate = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
/** "2026-12-18" as a local date, not UTC midnight. */
const parseDay = (day: string) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}
const compactRupees = (paise: number) => {
  const rupees = paise / 100
  if (rupees >= 1_00_000) return `₹${(rupees / 1_00_000).toFixed(rupees >= 10_00_000 ? 0 : 1)}L`
  if (rupees >= 1000) return `₹${Math.round(rupees / 1000)}k`
  return `₹${rupees}`
}

export function SalesChart() {
  const [days, setDays] = useState(14)
  const sales = useQuery(salesQuery(days))
  const rows = sales.data?.days ?? []
  const total = rows.reduce((sum, d) => sum + d.revenue, 0)
  const orders = rows.reduce((sum, d) => sum + d.orders, 0)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales</CardTitle>
        <CardDescription>
          {sales.data
            ? `${formatPaise(total)} from ${orders} order${orders === 1 ? '' : 's'} in the last ${days} days. Cancelled and returned orders are left out.`
            : 'Loading…'}
        </CardDescription>
        <CardAction>
          <Tabs value={String(days)} onValueChange={(v) => setDays(Number(v))}>
            <TabsList>
              <TabsTrigger value="14">14 days</TabsTrigger>
              <TabsTrigger value="30">30 days</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <CardContent>
        {sales.error ? (
          <p className="text-sm text-destructive">Couldn't load sales: {sales.error.message}</p>
        ) : !sales.data ? (
          <Skeleton className="h-56 w-full" />
        ) : (
          <ChartContainer config={config} className="aspect-auto h-56 w-full">
            <BarChart data={rows} margin={{ left: 0, right: 4, top: 4 }} accessibilityLayer>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={24}
                tickFormatter={(d: string) => shortDate.format(parseDay(d))}
              />
              <YAxis tickLine={false} axisLine={false} width={48} tickFormatter={compactRupees} allowDecimals={false} />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) => {
                      const row = payload?.[0]?.payload as { date: string; orders: number } | undefined
                      return row ? `${fullDate.format(parseDay(row.date))} · ${row.orders} order${row.orders === 1 ? '' : 's'}` : ''
                    }}
                    formatter={(value) => (
                      <span className="flex w-full justify-between gap-4">
                        <span className="text-muted-foreground">Sales</span>
                        <span className="font-medium tabular-nums">{formatPaise(Number(value))}</span>
                      </span>
                    )}
                  />
                }
              />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
