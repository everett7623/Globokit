// 名称: 出口退税计算器
// 描述: 按采购发票、增值税率、退税率和 FOB 收入估算退税额与利润，支持一键分享链接还原参数
// 路径: Globokit/app/tools/export-tax-rebate-calculator/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { Suspense, useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calculator, Info, Percent, ReceiptText, RotateCcw, TrendingUp, Wallet } from 'lucide-react'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { ToolSuspenseFallback } from '@/components/tools/tool-suspense-fallback'
import { ShareLinkButton, SharedParamsBanner } from '@/components/tools/share-link-button'
import { calculateExportTaxRebate, DEFAULT_EXPORT_TAX_REBATE_INPUTS, ExportTaxRebateInputs, PurchaseTaxMode } from '@/lib/tools/export-tax-rebate-calculator'
import { buildShareUrl, decodeShareQuery, type ShareSchema } from '@/lib/tools/share-state'
import { cn } from '@/lib/utils'
import { ScenarioPresets, type ScenarioPreset } from '@/components/tools/scenario-presets'

type NumericField = Exclude<keyof ExportTaxRebateInputs, 'purchaseTaxMode'>
type FormState = Record<NumericField, string> & { purchaseTaxMode: PurchaseTaxMode }
const defaults = DEFAULT_EXPORT_TAX_REBATE_INPUTS
const initialForm: FormState = {
  purchaseTaxMode: defaults.purchaseTaxMode, purchaseAmountCny: String(defaults.purchaseAmountCny), vatRatePercent: String(defaults.vatRatePercent),
  rebateRatePercent: String(defaults.rebateRatePercent), fobAmountForeign: String(defaults.fobAmountForeign), exchangeRate: String(defaults.exchangeRate),
  domesticFreightCny: String(defaults.domesticFreightCny), customsAndPortFeeCny: String(defaults.customsAndPortFeeCny), agencyFeeCny: String(defaults.agencyFeeCny), otherCostCny: String(defaults.otherCostCny),
}
const REBATE_SHARE_SCHEMA: ShareSchema<FormState> = {
  purchaseTaxMode: { param: 'm', kind: 'enum', allowedValues: ['tax-inclusive', 'tax-exclusive'] as const },
  purchaseAmountCny: { param: 'pur', kind: 'number-string' },
  vatRatePercent: { param: 'vat', kind: 'number-string' },
  rebateRatePercent: { param: 'reb', kind: 'number-string' },
  fobAmountForeign: { param: 'fob', kind: 'number-string' },
  exchangeRate: { param: 'fx', kind: 'number-string' },
  domesticFreightCny: { param: 'dom', kind: 'number-string' },
  customsAndPortFeeCny: { param: 'cus', kind: 'number-string' },
  agencyFeeCny: { param: 'ag', kind: 'number-string' },
  otherCostCny: { param: 'oth', kind: 'number-string' },
}
const fields: Array<{ field: NumericField; label: string; suffix: string; group: 'trade' | 'expense' }> = [
  { field: 'purchaseAmountCny', label: '采购金额', suffix: 'CNY', group: 'trade' }, { field: 'vatRatePercent', label: '增值税率', suffix: '%', group: 'trade' },
  { field: 'rebateRatePercent', label: '出口退税率', suffix: '%', group: 'trade' }, { field: 'fobAmountForeign', label: 'FOB 出口金额', suffix: '外币', group: 'trade' },
  { field: 'exchangeRate', label: '折算汇率', suffix: 'CNY', group: 'trade' }, { field: 'domesticFreightCny', label: '国内运输费', suffix: 'CNY', group: 'expense' },
  { field: 'customsAndPortFeeCny', label: '报关与港杂费', suffix: 'CNY', group: 'expense' }, { field: 'agencyFeeCny', label: '代理服务费', suffix: 'CNY', group: 'expense' },
  { field: 'otherCostCny', label: '其他出口费用', suffix: 'CNY', group: 'expense' },
]
const money = new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY', maximumFractionDigits: 2 })
const num = (value: string) => Number.isFinite(Number(value)) ? Number(value) : 0
const TAX_RATE_PRESETS: Array<ScenarioPreset<Partial<FormState>>> = [
  { label: '13% 退 13%', description: '常见增值税率 13%、出口退税率 13% 的足额退税口径', values: { vatRatePercent: '13', rebateRatePercent: '13' } },
  { label: '13% 退 9%', description: '增值税率 13%、退税率 9%，存在 4% 征退税差', values: { vatRatePercent: '13', rebateRatePercent: '9' } },
  { label: '13% 退 6%', description: '增值税率 13%、退税率 6%，需重点关注征退税差成本', values: { vatRatePercent: '13', rebateRatePercent: '6' } },
  { label: '9% 退 9%', description: '适用于增值税率和退税率均为 9% 的商品口径', values: { vatRatePercent: '9', rebateRatePercent: '9' } },
]

function ExportTaxRebateCalculatorContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [initialDecoded] = useState(() => decodeShareQuery(searchParams, initialForm, REBATE_SHARE_SCHEMA))
  const [form, setForm] = useState(initialDecoded.state)
  const [fromShare, setFromShare] = useState(initialDecoded.hasSharedParams)

  const result = useMemo(() => calculateExportTaxRebate({ purchaseTaxMode: form.purchaseTaxMode, purchaseAmountCny: num(form.purchaseAmountCny), vatRatePercent: num(form.vatRatePercent), rebateRatePercent: num(form.rebateRatePercent), fobAmountForeign: num(form.fobAmountForeign), exchangeRate: num(form.exchangeRate), domesticFreightCny: num(form.domesticFreightCny), customsAndPortFeeCny: num(form.customsAndPortFeeCny), agencyFeeCny: num(form.agencyFeeCny), otherCostCny: num(form.otherCostCny) }), [form])
  const update = (field: NumericField, value: string) => setForm((current) => ({ ...current, [field]: value }))
  const reset = () => { setForm(initialForm); setFromShare(false) }
  const getShareUrl = () => buildShareUrl(pathname, form, initialForm, REBATE_SHARE_SCHEMA)
  const getSummaryText = () => ['出口退税测算', `采购口径：${form.purchaseTaxMode === 'tax-inclusive' ? '含税采购' : '未税采购'}`, `增值税率/退税率：${form.vatRatePercent}% / ${form.rebateRatePercent}%`, `FOB 收入：${money.format(result.fobRevenueCny)}`, `预计退税：${money.format(result.estimatedRebateCny)}`, `征退税差成本：${money.format(result.nonRefundableTaxCostCny)}`, `采购现金支出：${money.format(result.purchaseCashOutflowCny)}`, `出口费用：${money.format(result.exportExpenseCny)}`, `退税后利润：${money.format(result.profitBeforeTaxCny)}`, `利润率：${result.profitMarginPercent.toFixed(2)}%`].join('\n')
  const cards = [
    { label: '预计退税额', value: money.format(result.estimatedRebateCny), caption: `收入占比 ${result.rebateSharePercent.toFixed(1)}%`, icon: ReceiptText },
    { label: 'FOB 折算收入', value: money.format(result.fobRevenueCny), caption: `汇率 ${form.exchangeRate}`, icon: Wallet },
    { label: '退税后利润', value: money.format(result.profitBeforeTaxCny), caption: `利润率 ${result.profitMarginPercent.toFixed(1)}%`, icon: TrendingUp },
    { label: '征退税差成本', value: money.format(result.nonRefundableTaxCostCny), caption: `税率差 ${Math.max(0, num(form.vatRatePercent) - num(form.rebateRatePercent))}%`, icon: Percent },
  ]
  const renderField = ({ field, label, suffix }: typeof fields[number]) => <div key={field} className="space-y-2"><Label htmlFor={field}>{label}</Label><div className="relative"><Input id={field} type="text" inputMode="decimal" value={form[field]} onChange={(e) => update(field, e.target.value)} className="h-11 pr-20 tabular-nums" /><span className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-xs text-muted-foreground">{suffix}</span></div></div>

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">出口退税计算器</h1>
          <p className="text-muted-foreground">按采购发票、增值税率、退税率和 FOB 收入，估算退税额与退税后利润。</p>
        </div>
        <ShareLinkButton getShareUrl={getShareUrl} size="sm" className="shrink-0" />
      </div>
      {fromShare && <SharedParamsBanner onReset={reset} />}
      <div className="grid gap-4 md:grid-cols-4">{cards.map(({ label, value, caption, icon: Icon }) => <Card key={label}><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-sm"><Icon className="h-4 w-4" />{label}</CardTitle></CardHeader><CardContent><div className={cn('text-2xl font-bold', label === '退税后利润' && result.profitBeforeTaxCny < 0 && 'text-red-600')}>{value}</div><p className="text-xs text-muted-foreground">{caption}</p></CardContent></Card>)}</div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <Card>
          <CardHeader><div className="flex items-start justify-between gap-3"><div><CardTitle className="flex items-center gap-2"><Calculator className="h-5 w-5" />测算参数</CardTitle><CardDescription>采购金额口径会影响不含税成本与进项税拆分</CardDescription></div><Button variant="outline" size="sm" onClick={reset}><RotateCcw className="mr-2 h-4 w-4" />重置</Button></div></CardHeader>
          <CardContent className="space-y-6">
            <Tabs value={form.purchaseTaxMode} onValueChange={(value) => setForm((current) => ({ ...current, purchaseTaxMode: value as PurchaseTaxMode }))}><TabsList className="grid w-full grid-cols-2"><TabsTrigger value="tax-inclusive">采购金额含税</TabsTrigger><TabsTrigger value="tax-exclusive">采购金额未税</TabsTrigger></TabsList></Tabs>
            <ScenarioPresets presets={TAX_RATE_PRESETS} onSelect={(values) => setForm((current) => ({ ...current, ...values }))} />
            <div className="grid gap-4 md:grid-cols-2">{fields.filter((field) => field.group === 'trade').map(renderField)}</div>
            <div><h3 className="mb-3 text-sm font-semibold">出口费用</h3><div className="grid gap-4 md:grid-cols-2">{fields.filter((field) => field.group === 'expense').map(renderField)}</div></div>
            {num(form.rebateRatePercent) > num(form.vatRatePercent) && <Alert variant="destructive"><Info className="h-4 w-4" /><AlertDescription>退税率不能高于增值税率，当前测算已按增值税率封顶。</AlertDescription></Alert>}
            <Alert><Info className="h-4 w-4" /><AlertDescription>结果仅用于业务预算。实际退税以商品 HS 编码、有效增值税发票、申报口径、收汇及主管税务机关审核为准。</AlertDescription></Alert>
            <div className="flex flex-wrap gap-2">
              <EnhancedCopyButton text={getSummaryText()}>复制测算摘要</EnhancedCopyButton>
              <ShareLinkButton getShareUrl={getShareUrl} />
            </div>
          </CardContent>
        </Card>
        <div className="space-y-6">
          <Card><CardHeader><CardTitle>采购与税额拆分</CardTitle><div><Badge variant="secondary">{form.purchaseTaxMode === 'tax-inclusive' ? '含税采购' : '未税采购'}</Badge></div></CardHeader><CardContent className="space-y-3"><Row label="不含税采购额" value={result.purchaseExclusiveCny} /><Row label="进项增值税" value={result.inputVatCny} /><Row label="采购现金支出" value={result.purchaseCashOutflowCny} /><Row label="出口费用" value={result.exportExpenseCny} /></CardContent></Card>
          <Card><CardHeader><CardTitle>利润桥</CardTitle></CardHeader><CardContent className="space-y-3"><Row label="FOB 折算收入" value={result.fobRevenueCny} /><Row label="预计退税收入" value={result.estimatedRebateCny} /><Row label="收入合计" value={result.totalIncomeCny} /><Row label="成本合计" value={result.totalCostCny} /><div className="flex justify-between border-t pt-3 font-semibold"><span>退税后利润</span><span>{money.format(result.profitBeforeTaxCny)}</span></div></CardContent></Card>
        </div>
      </div>
    </MobileFriendlyWrapper>
  )
}

export default function ExportTaxRebateCalculatorPage() {
  return (
    <Suspense fallback={<ToolSuspenseFallback label="正在加载出口退税计算器…" />}>
      <ExportTaxRebateCalculatorContent />
    </Suspense>
  )
}

function Row({ label, value }: { label: string; value: number }) { return <div className="flex justify-between gap-4 rounded-md bg-muted/50 px-3 py-2 text-sm"><span className="text-muted-foreground">{label}</span><span className="font-medium">{money.format(value)}</span></div> }
