// 名称: 外贸跟单关键节点时间轴组件
// 描述: 展示按时间正序排列的订单倒排里程碑、总跨度摘要与一键复制排期入口
// 路径: Globokit/app/tools/order-milestone-planner/milestone-timeline.tsx
// 作者: everettlabs
// 更新时间: 2026-12-30

'use client'

import { CalendarClock, Copy } from 'lucide-react'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { MilestonePlanResult } from '@/lib/tools/order-milestone-planner'

interface MilestoneTimelineProps {
  result: MilestonePlanResult
}

export function MilestoneTimeline({ result }: MilestoneTimelineProps) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarClock className="h-5 w-5 text-emerald-600 dark:text-cyan-300" />
              {result.orderLabel} · 倒排时间轴
            </CardTitle>
            <CardDescription>
              最晚启动 <span className="font-mono font-semibold text-slate-900 dark:text-white">{result.startDate}</span>
              {' → '}ETD <span className="font-mono font-semibold text-slate-900 dark:text-white">{result.etdDate}</span>
              {result.etaDate && <> → ETA <span className="font-mono font-semibold text-slate-900 dark:text-white">{result.etaDate}</span></>}
              （总跨度 {result.totalSpanDays} 天）
            </CardDescription>
          </div>
          <EnhancedCopyButton text={result.markdown} variant="default" size="sm">
            <Copy className="mr-1.5 h-4 w-4" />
            复制 Markdown 排期
          </EnhancedCopyButton>
        </div>
      </CardHeader>
      <CardContent>
        <ol className="space-y-3">
          {result.milestones.map((item, idx) => {
            const offsetLabel =
              item.daysBeforeEtd === 0
                ? 'ETD 当日'
                : item.daysBeforeEtd > 0
                  ? `ETD -${item.daysBeforeEtd} 天`
                  : `ETD +${Math.abs(item.daysBeforeEtd)} 天`
            return (
              <li
                key={item.id}
                className="flex flex-col gap-2 rounded-lg border bg-white/85 p-3.5 sm:flex-row sm:items-start sm:justify-between dark:border-white/10 dark:bg-slate-950/50"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 font-mono text-xs font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                    {idx + 1}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                        {item.date}
                      </span>
                      <span className="text-xs text-muted-foreground">{item.weekday}</span>
                      <Badge variant="outline" className="text-[11px]">{item.owner}</Badge>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-slate-950 dark:text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-5 text-slate-600 dark:text-slate-300">{item.note}</p>
                  </div>
                </div>
                <Badge variant="secondary" className="w-fit shrink-0 font-mono text-[11px]">
                  {offsetLabel}
                </Badge>
              </li>
            )
          })}
        </ol>
      </CardContent>
    </Card>
  )
}
