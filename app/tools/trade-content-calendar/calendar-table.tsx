// 名称: 外贸营销内容日历排期列表组件
// 描述: 展示节前预热节点、影响级别、推荐动作与英文主题参考
// 路径: Globokit/app/tools/trade-content-calendar/calendar-table.tsx
// 作者: everettlabs
// 更新时间: 2026-12-25

'use client'

import { CalendarDays } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { ContentCalendarResult } from '@/lib/tools/trade-content-calendar'

interface CalendarTableProps {
  result: ContentCalendarResult
}

const IMPACT_META = {
  high: { label: '高影响大假', variant: 'destructive' as const },
  medium: { label: '中等影响', variant: 'secondary' as const },
  low: { label: '常规节日', variant: 'outline' as const },
}

export function CalendarTable({ result }: CalendarTableProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarDays className="h-5 w-5" />
              {result.countryFlag} {result.countryName} · {result.year} {result.quarterLabel}
            </CardTitle>
            <CardDescription>
              共 {result.totalCount} 个营销节点（其中高影响大假 {result.highImpactCount} 个，按节前 {result.leadDays} 天推算预热日）
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {result.items.length === 0 ? (
          <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
            该市场在当前季度暂无收录节假日，可切换「全年（Q1–Q4）」或更换其他目标市场查看。
          </div>
        ) : (
          <div className="space-y-3">
            {result.items.map((item) => {
              const impact = IMPACT_META[item.impact]
              return (
                <div
                  key={item.id}
                  className="rounded-lg border bg-white/85 p-4 dark:border-white/10 dark:bg-slate-950/50"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        预热 {item.preheatDate}
                      </span>
                      <span className="text-xs text-muted-foreground">→</span>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-300">
                        节日 {item.holidayDate}
                      </span>
                      <Badge variant={impact.variant} className="text-xs">{impact.label}</Badge>
                      <Badge variant="outline" className="text-xs">{item.channelLabel}</Badge>
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-semibold text-slate-950 dark:text-white">
                    {item.holidayNameCN}
                    {item.holidayNameCN !== item.holidayName && (
                      <span className="ml-2 font-normal text-muted-foreground">({item.holidayName})</span>
                    )}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    动作建议：{item.actionPlan}
                  </p>
                  <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                    主题参考：{item.subjectIdea}
                  </p>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
