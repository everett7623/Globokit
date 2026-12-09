// 名称: 外贸报价利润计算器
// 描述: 根据采购成本、费用、汇率、佣金和目标利润率计算外贸报价，支持一键分享链接还原参数
// 路径: Globokit/app/tools/quote-calculator/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { Suspense, useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { QuoteForm } from './quote-form'
import { INITIAL_FORM, buildSummary, toNumber, type FormState, type NumericField, type QuoteCurrency } from './quote-page-data'
import { QuoteResults, QuoteStats } from './quote-results'
import { ShareLinkButton, SharedParamsBanner } from '@/components/tools/share-link-button'
import { EnhancedAlert } from '@/components/ui/enhanced-alert'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { ToolSuspenseFallback } from '@/components/tools/tool-suspense-fallback'
import { calculateQuote, QUOTE_TERM_OPTIONS, type QuoteInputs, type QuoteMode, type QuoteTerm } from '@/lib/tools/quote-calculator'
import { buildShareUrl, decodeShareQuery, type ShareSchema } from '@/lib/tools/share-state'

type ShareableQuoteState = FormState & { mode: QuoteMode }
const INITIAL_SHARE_STATE: ShareableQuoteState = { ...INITIAL_FORM, mode: 'target-margin' }
const QUOTE_SHARE_SCHEMA: ShareSchema<ShareableQuoteState> = {
  mode: { param: 'm', kind: 'enum', allowedValues: ['target-margin', 'known-price'] as const },
  quoteTerm: { param: 't', kind: 'enum', allowedValues: QUOTE_TERM_OPTIONS.map((item) => item.code) },
  currency: { param: 'cur', kind: 'enum', allowedValues: ['USD', 'EUR', 'GBP', 'CNY'] as const },
  unitCostCny: { param: 'cost', kind: 'number-string' },
  quantity: { param: 'qty', kind: 'number-string' },
  domesticFeeCny: { param: 'dom', kind: 'number-string' },
  exportFeeCny: { param: 'exp', kind: 'number-string' },
  internationalFreightCny: { param: 'frt', kind: 'number-string' },
  insuranceFeeCny: { param: 'ins', kind: 'number-string' },
  destinationFeeCny: { param: 'dst', kind: 'number-string' },
  importDutyTaxCny: { param: 'tax', kind: 'number-string' },
  exchangeRate: { param: 'fx', kind: 'number-string' },
  targetMarginPercent: { param: 'mg', kind: 'number-string' },
  sellingPriceForeign: { param: 'sp', kind: 'number-string' },
  commissionPercent: { param: 'com', kind: 'number-string' },
  paymentFeePercent: { param: 'pf', kind: 'number-string' },
  rebatePercent: { param: 'reb', kind: 'number-string' },
  vatPercent: { param: 'vat', kind: 'number-string' },
}

function QuoteCalculatorContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [initialDecoded] = useState(() => decodeShareQuery(searchParams, INITIAL_SHARE_STATE, QUOTE_SHARE_SCHEMA))
  const [mode, setMode] = useState<QuoteMode>(initialDecoded.state.mode)
  const [form, setForm] = useState<FormState>(() => {
    const { mode: _ignored, ...rest } = initialDecoded.state
    void _ignored
    return rest
  })
  const [fromShare, setFromShare] = useState(initialDecoded.hasSharedParams)

  const formatter = useMemo(() => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: form.currency, maximumFractionDigits: 2 }), [form.currency])
  const inputs = useMemo<QuoteInputs>(() => ({
    quoteTerm: form.quoteTerm, unitCostCny: toNumber(form.unitCostCny), quantity: toNumber(form.quantity), domesticFeeCny: toNumber(form.domesticFeeCny), exportFeeCny: toNumber(form.exportFeeCny),
    internationalFreightCny: toNumber(form.internationalFreightCny), insuranceFeeCny: toNumber(form.insuranceFeeCny), destinationFeeCny: toNumber(form.destinationFeeCny), importDutyTaxCny: toNumber(form.importDutyTaxCny),
    exchangeRate: toNumber(form.exchangeRate), targetMarginPercent: toNumber(form.targetMarginPercent), sellingPriceForeign: toNumber(form.sellingPriceForeign), commissionPercent: toNumber(form.commissionPercent), paymentFeePercent: toNumber(form.paymentFeePercent), rebatePercent: toNumber(form.rebatePercent), vatPercent: toNumber(form.vatPercent),
  }), [form])
  const calculation = useMemo(() => { try { return { result: calculateQuote(inputs, mode), error: '' } } catch (error) { return { result: null, error: error instanceof Error ? error.message : '报价参数无法计算，请检查输入' } } }, [inputs, mode])
  const formatForeign = (value: number) => formatter.format(value)
  const getSummaryText = () => calculation.result ? buildSummary(calculation.result, form.currency, formatForeign) : ''
  const reset = () => { setMode('target-margin'); setForm(INITIAL_FORM); setFromShare(false) }
  const updateField = (field: NumericField, value: string) => setForm((current) => ({ ...current, [field]: value }))
  const getShareUrl = () => buildShareUrl(pathname, { ...form, mode }, INITIAL_SHARE_STATE, QUOTE_SHARE_SCHEMA)

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">外贸报价利润计算器</h1>
          <p className="text-muted-foreground">结合采购成本、运费、汇率、佣金和目标利润率，按 EXW/FCA/FOB/CFR/CIF/DDP 等条款测算报价区间。</p>
        </div>
        <ShareLinkButton getShareUrl={getShareUrl} size="sm" className="shrink-0" />
      </div>
      {fromShare && <SharedParamsBanner onReset={reset} />}
      {calculation.error && (
        <EnhancedAlert type="error" title="计算错误" message={calculation.error} action={{ label: '重置', onClick: reset }} className="mb-6" />
      )}
      {calculation.result && <QuoteStats result={calculation.result} formatForeign={formatForeign} />}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(320px,0.95fr)]">
        <QuoteForm
          form={form}
          mode={mode}
          missingCostLabels={calculation.result?.missingCostLabels ?? []}
          onFieldChange={updateField}
          onModeChange={setMode}
          onTermChange={(quoteTerm: QuoteTerm) => setForm((current) => ({ ...current, quoteTerm }))}
          onCurrencyChange={(currency: QuoteCurrency, exchangeRate: string) => setForm((current) => ({ ...current, currency, exchangeRate }))}
          onPreset={(values, nextMode) => { setMode(nextMode); setForm((current) => ({ ...current, ...values })) }}
          onReset={reset}
        />
        <QuoteResults result={calculation.result} mode={mode} currency={form.currency} summaryText={getSummaryText()} formatForeign={formatForeign} />
      </div>
    </MobileFriendlyWrapper>
  )
}

export default function QuoteCalculatorPage() {
  return (
    <Suspense fallback={<ToolSuspenseFallback label="正在加载报价计算器…" />}>
      <QuoteCalculatorContent />
    </Suspense>
  )
}
