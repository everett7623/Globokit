// 名称: 进口到岸成本计算器
// 描述: 按货值、运费、保险、关税、进口增值税和本地费用测算进口到岸成本，支持一键分享链接还原参数
// 路径: Globokit/app/tools/import-landed-cost-calculator/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { Suspense, useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { ImportCostForm } from './import-cost-form'
import { CURRENCY_OPTIONS, INITIAL_FORM, buildSummary, toNumber, type FormState, type NumericField } from './import-cost-page-data'
import { ImportCostResults, ImportCostStats } from './import-cost-results'
import { ShareLinkButton, SharedParamsBanner } from '@/components/tools/share-link-button'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { ToolSuspenseFallback } from '@/components/tools/tool-suspense-fallback'
import { calculateImportLandedCost, type ImportCurrency, type ImportLandedCostInputs } from '@/lib/tools/import-landed-cost-calculator'
import { buildShareUrl, decodeShareQuery, type ShareSchema } from '@/lib/tools/share-state'

const IMPORT_SHARE_SCHEMA: ShareSchema<FormState> = {
  currency: { param: 'cur', kind: 'enum', allowedValues: CURRENCY_OPTIONS.map((item) => item.value) },
  quantity: { param: 'qty', kind: 'number-string' },
  unitPriceForeign: { param: 'up', kind: 'number-string' },
  exchangeRate: { param: 'fx', kind: 'number-string' },
  internationalFreightForeign: { param: 'frt', kind: 'number-string' },
  insuranceForeign: { param: 'ins', kind: 'number-string' },
  otherForeignCost: { param: 'othf', kind: 'number-string' },
  dutyRatePercent: { param: 'duty', kind: 'number-string' },
  vatRatePercent: { param: 'vat', kind: 'number-string' },
  customsFeeCny: { param: 'cus', kind: 'number-string' },
  portChargeCny: { param: 'port', kind: 'number-string' },
  domesticFreightCny: { param: 'dom', kind: 'number-string' },
  otherLocalCostCny: { param: 'othl', kind: 'number-string' },
  targetSellingPriceCny: { param: 'sp', kind: 'number-string' },
}

function ImportLandedCostCalculatorContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [initialDecoded] = useState(() => decodeShareQuery(searchParams, INITIAL_FORM, IMPORT_SHARE_SCHEMA))
  const [form, setForm] = useState<FormState>(initialDecoded.state)
  const [fromShare, setFromShare] = useState(initialDecoded.hasSharedParams)

  const foreignFormatter = useMemo(() => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: form.currency, maximumFractionDigits: 2 }), [form.currency])
  const inputs = useMemo<ImportLandedCostInputs>(() => ({
    quantity: toNumber(form.quantity), unitPriceForeign: toNumber(form.unitPriceForeign), exchangeRate: toNumber(form.exchangeRate), internationalFreightForeign: toNumber(form.internationalFreightForeign),
    insuranceForeign: toNumber(form.insuranceForeign), otherForeignCost: toNumber(form.otherForeignCost), dutyRatePercent: toNumber(form.dutyRatePercent), vatRatePercent: toNumber(form.vatRatePercent),
    customsFeeCny: toNumber(form.customsFeeCny), portChargeCny: toNumber(form.portChargeCny), domesticFreightCny: toNumber(form.domesticFreightCny), otherLocalCostCny: toNumber(form.otherLocalCostCny), targetSellingPriceCny: toNumber(form.targetSellingPriceCny),
  }), [form])
  const result = useMemo(() => calculateImportLandedCost(inputs), [inputs])
  const formatForeign = (value: number) => foreignFormatter.format(value)
  const getSummaryText = () => buildSummary(result, form.currency, formatForeign)
  const updateField = (field: NumericField, value: string) => setForm((current) => ({ ...current, [field]: value }))
  const reset = () => { setForm(INITIAL_FORM); setFromShare(false) }
  const getShareUrl = () => buildShareUrl(pathname, form, INITIAL_FORM, IMPORT_SHARE_SCHEMA)

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">进口到岸成本计算器</h1>
          <p className="text-muted-foreground">按货值、国际运费、保险、关税、进口增值税和本地清关费用，快速测算进口到岸总成本与每件成本。</p>
        </div>
        <ShareLinkButton getShareUrl={getShareUrl} size="sm" className="shrink-0" />
      </div>
      {fromShare && <SharedParamsBanner onReset={reset} />}
      <ImportCostStats result={result} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <ImportCostForm
          form={form}
          goodsValue={formatForeign(result.goodsValueForeign)}
          foreignCostTotal={formatForeign(result.foreignCostTotal)}
          onFieldChange={updateField}
          onCurrencyChange={(currency: ImportCurrency, exchangeRate: string) => setForm((current) => ({ ...current, currency, exchangeRate }))}
          onPreset={(values) => setForm((current) => ({ ...current, ...values }))}
          summaryText={getSummaryText()}
          onReset={reset}
        />
        <ImportCostResults result={result} currency={form.currency} />
      </div>
    </MobileFriendlyWrapper>
  )
}

export default function ImportLandedCostCalculatorPage() {
  return (
    <Suspense fallback={<ToolSuspenseFallback label="正在加载到岸成本计算器…" />}>
      <ImportLandedCostCalculatorContent />
    </Suspense>
  )
}
