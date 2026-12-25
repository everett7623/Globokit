// 名称: 外贸营销内容日历生成器页面
// 描述: 结合 171 国节假日数据生成外贸邮件与社媒营销排期表，支持复制 Markdown 与下载 CSV
// 路径: Globokit/app/tools/trade-content-calendar/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-25

'use client'

import { useMemo, useState } from 'react'
import { Copy, Download, SlidersHorizontal } from 'lucide-react'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EnhancedAlert } from '@/components/ui/enhanced-alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  generateTradeContentCalendar,
  getCalendarMarketOptions,
  POPULAR_MARKET_CODES,
  type CalendarChannel,
  type CalendarQuarter,
  type ContentCalendarInput,
  type ContentCalendarResult,
  type SupportedCalendarYear,
} from '@/lib/tools/trade-content-calendar'
import { CalendarTable } from './calendar-table'

const MARKET_OPTIONS = getCalendarMarketOptions()

export default function TradeContentCalendarPage() {
  const [form, setForm] = useState<ContentCalendarInput>({
    countryCode: 'US',
    year: 2026,
    quarter: 0,
    leadDays: 14,
    channel: 'all',
  })

  const computation = useMemo<{ result: ContentCalendarResult | null; error: string }>(() => {
    try {
      return { result: generateTradeContentCalendar(form), error: '' }
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : '生成日历失败，请检查参数' }
    }
  }, [form])

  const handleDownloadCsv = () => {
    if (!computation.result) return
    const blob = new Blob(['\uFEFF' + computation.result.csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `globokit-content-calendar-${form.countryCode.toLowerCase()}-${form.year}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">外贸营销内容日历生成器</h1>
        <p className="text-muted-foreground">
          基于站内 171 国 2025–2027 节假日数据，按目标市场与季度自动生成带节前预热节点的开发信与社媒排期表，支持导出 Markdown 与 CSV。
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <SlidersHorizontal className="h-4 w-4" />
              排期参数配置
            </CardTitle>
            <CardDescription>选定目标市场与节前预热天数，右侧实时生成排期</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="calendar-country">目标市场</Label>
              <select
                id="calendar-country"
                value={form.countryCode}
                onChange={(event) => setForm((c) => ({ ...c, countryCode: event.target.value }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {MARKET_OPTIONS.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {POPULAR_MARKET_CODES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setForm((c) => ({ ...c, countryCode: code }))}
                    className={`rounded border px-2 py-0.5 text-xs transition-colors ${
                      form.countryCode === code
                        ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-200'
                        : 'border-slate-200 text-slate-600 hover:border-emerald-300 dark:border-white/15 dark:text-slate-300'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="calendar-year">年份</Label>
                <select
                  id="calendar-year"
                  value={form.year}
                  onChange={(event) => setForm((c) => ({ ...c, year: Number(event.target.value) as SupportedCalendarYear }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value={2025}>2025 年</option>
                  <option value={2026}>2026 年</option>
                  <option value={2027}>2027 年</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="calendar-quarter">周期范围</Label>
                <select
                  id="calendar-quarter"
                  value={form.quarter}
                  onChange={(event) => setForm((c) => ({ ...c, quarter: Number(event.target.value) as CalendarQuarter }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value={0}>全年（Q1–Q4）</option>
                  <option value={1}>Q1（1–3 月）</option>
                  <option value={2}>Q2（4–6 月）</option>
                  <option value={3}>Q3（7–9 月）</option>
                  <option value={4}>Q4（10–12 月）</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="calendar-lead">节前预热（天）</Label>
                <Input
                  id="calendar-lead"
                  type="number"
                  min={1}
                  max={60}
                  value={form.leadDays}
                  onChange={(event) => setForm((c) => ({ ...c, leadDays: Number(event.target.value) || 0 }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="calendar-channel">推广渠道</Label>
                <select
                  id="calendar-channel"
                  value={form.channel}
                  onChange={(event) => setForm((c) => ({ ...c, channel: event.target.value as CalendarChannel }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="all">邮件 + 社媒</option>
                  <option value="email">仅外贸邮件</option>
                  <option value="social">仅海外社媒</option>
                </select>
              </div>
            </div>

            {computation.result && (
              <div className="flex flex-wrap gap-2 pt-2">
                <EnhancedCopyButton text={computation.result.markdown} variant="outline" size="sm">
                  <Copy className="mr-1.5 h-4 w-4" />
                  复制 Markdown
                </EnhancedCopyButton>
                <Button type="button" variant="outline" size="sm" onClick={handleDownloadCsv}>
                  <Download className="mr-1.5 h-4 w-4" />
                  导出 CSV
                </Button>
              </div>
            )}

            {computation.error && <EnhancedAlert type="error" title="参数错误" message={computation.error} />}
          </CardContent>
        </Card>

        <div>{computation.result && <CalendarTable result={computation.result} />}</div>
      </div>
    </MobileFriendlyWrapper>
  )
}
