// 名称: 信用证远期贴现计算器
// 描述: 测算远期信用证贴现到手净额与实际年化成本，对比即期收款，支持一键分享链接还原
// 路径: Globokit/app/tools/lc-discount-calculator/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-07

'use client'

import { Suspense, useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Info, TrendingDown } from 'lucide-react'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { ToolSuspenseFallback } from '@/components/tools/tool-suspense-fallback'
import { ShareLinkButton, SharedParamsBanner } from '@/components/tools/share-link-button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EnhancedAlert } from '@/components/ui/enhanced-alert'
import { DEFAULT_LC_DISCOUNT_INPUTS, buildLcDiscountSummary, calculateLcDiscount } from '@/lib/tools/lc-discount-calculator'
import { buildShareUrl, decodeShareQuery, type ShareSchema } from '@/lib/tools/share-state'
import { LcDiscountForm, type LcDiscountFormState } from './lc-discount-form'

const INITIAL_FORM: LcDiscountFormState = {
  faceAmount: String(DEFAULT_LC_DISCOUNT_INPUTS.faceAmount),
  currency: DEFAULT_LC_DISCOUNT_INPUTS.currency,
  tenorDays: String(DEFAULT_LC_DISCOUNT_INPUTS.tenorDays),
  discountRatePercent: String(DEFAULT_LC_DISCOUNT_INPUTS.discountRatePercent),
  acceptanceFeePercent: String(DEFAULT_LC_DISCOUNT_INPUTS.acceptanceFeePercent),
  cableFee: String(DEFAULT_LC_DISCOUNT_INPUTS.cableFee),
  sightFeePercent: String(DEFAULT_LC_DISCOUNT_INPUTS.sightFeePercent),
}

const LC_DISCOUNT_SHARE_SCHEMA: ShareSchema<LcDiscountFormState> = {
  faceAmount: { param: 'amt', kind: 'number-string' },
  currency: { param: 'cur', kind: 'enum', allowedValues: ['USD', 'EUR', 'GBP', 'CNY', 'JPY'] as const },
  tenorDays: { param: 'days', kind: 'number-string' },
  discountRatePercent: { param: 'rate', kind: 'number-string' },
  acceptanceFeePercent: { param: 'acc', kind: 'number-string' },
  cableFee: { param: 'cab', kind: 'number-string' },
  sightFeePercent: { param: 'sgt', kind: 'number-string' },
}

function toNumber(value: string): number {
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) ? parsed : 0
}

function LcDiscountCalculatorContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [initialDecoded] = useState(() => decodeShareQuery(searchParams, INITIAL_FORM, LC_DISCOUNT_SHARE_SCHEMA))
  const [form, setForm] = useState<LcDiscountFormState>(initialDecoded.state)
  const [fromShare, setFromShare] = useState(initialDecoded.hasSharedParams)

  const calculation = useMemo(() => {
    try {
      return {
        result: calculateLcDiscount({
          faceAmount: toNumber(form.faceAmount),
          currency: form.currency,
          tenorDays: toNumber(form.tenorDays),
          discountRatePercent: toNumber(form.discountRatePercent),
          acceptanceFeePercent: toNumber(form.acceptanceFeePercent),
          cableFee: toNumber(form.cableFee),
          sightFeePercent: toNumber(form.sightFeePercent),
        }),
        error: '',
      }
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : '贴现测算无法计算，请检查输入' }
    }
  }, [form])

  const reset = () => { setForm(INITIAL_FORM); setFromShare(false) }
  const getShareUrl = () => buildShareUrl(pathname, form, INITIAL_FORM, LC_DISCOUNT_SHARE_SCHEMA)
  const money = (value: number) => `${value.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${form.currency || 'USD'}`

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">信用证远期贴现计算器</h1>
          <p className="text-muted-foreground">远期信用证承兑后想提前回款？输入贴现率与费用，测算到手净额与实际年化成本，并与即期收款对比再做决定。</p>
        </div>
        <ShareLinkButton getShareUrl={getShareUrl} size="sm" className="shrink-0" />
      </div>
      {fromShare && <SharedParamsBanner onReset={reset} />}
      {calculation.error && <EnhancedAlert type="error" title="计算错误" message={calculation.error} action={{ label: '重置', onClick: reset }} className="mb-6" />}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,1.1fr)]">
        <LcDiscountForm form={form} onChange={(patch) => setForm((current) => ({ ...current, ...patch }))} onReset={reset} />

        {calculation.result ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2"><TrendingDown className="h-5 w-5" />贴现测算</CardTitle>
                    <CardDescription>面值 {money(calculation.result.faceAmount)} · 远期 {calculation.result.tenorDays} 天</CardDescription>
                  </div>
                  <EnhancedCopyButton text={buildLcDiscountSummary(calculation.result)} variant="outline" size="sm">复制</EnhancedCopyButton>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-md border bg-emerald-50/70 px-4 py-3 dark:border-teal-400/20 dark:bg-teal-400/10">
                  <p className="text-xs text-muted-foreground">到手净额</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700 dark:text-teal-200">{money(calculation.result.netProceeds)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">实际年化成本 {calculation.result.effectiveAnnualRatePercent}% · 成本占面值 {calculation.result.costToFacePercent}%</p>
                </div>
                <div className="space-y-2">
                  <Row label="贴现利息" value={money(calculation.result.discountInterest)} />
                  <Row label="承兑手续费" value={money(calculation.result.acceptanceFee)} />
                  <Row label="邮电/单据处理费" value={money(calculation.result.cableFee)} />
                  <div className="flex items-center justify-between gap-4 border-t pt-2 text-sm font-semibold">
                    <span>总成本</span>
                    <span className="tabular-nums text-amber-700 dark:text-amber-300">{money(calculation.result.totalCost)}</span>
                  </div>
                </div>
                {calculation.result.sightComparison.enabled && (
                  <div className="rounded-md border bg-muted/20 p-3 text-sm leading-6 text-muted-foreground">
                    <p className="font-medium text-slate-700 dark:text-slate-200">与即期收款对比</p>
                    <p className="mt-1">即期净额 {money(calculation.result.sightComparison.sightNet)}</p>
                    <p className="mt-1">{calculation.result.sightComparison.note}</p>
                  </div>
                )}
                {calculation.result.warnings.length > 0 && (
                  <div className="space-y-1.5 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-200">
                    {calculation.result.warnings.map((warning) => (
                      <p key={warning} className="flex items-start gap-2"><Info className="mt-0.5 h-4 w-4 shrink-0" />{warning}</p>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">修正参数后查看贴现测算</div>
        )}
      </div>
    </MobileFriendlyWrapper>
  )
}

export default function LcDiscountCalculatorPage() {
  return (
    <Suspense fallback={<ToolSuspenseFallback label="正在加载信用证贴现计算器…" />}>
      <LcDiscountCalculatorContent />
    </Suspense>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 text-sm"><span className="text-muted-foreground">{label}</span><span className="font-medium tabular-nums">{value}</span></div>
}
