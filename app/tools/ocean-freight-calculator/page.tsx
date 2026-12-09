// 名称: 海运费用拆分计算器
// 描述: 按海运费、港杂、报关、保险和目的港费用测算海运成本摊销，支持一键分享链接还原参数
// 路径: Globokit/app/tools/ocean-freight-calculator/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { Suspense, useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { OceanFreightForm } from './ocean-freight-form'
import { INITIAL_FORM, formatCny, formatNumber, toNumber, type FormState, type NumericField } from './ocean-freight-page-data'
import { OceanFreightResults, OceanFreightStats } from './ocean-freight-results'
import { ShareLinkButton, SharedParamsBanner } from '@/components/tools/share-link-button'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { ToolSuspenseFallback } from '@/components/tools/tool-suspense-fallback'
import { calculateOceanFreight, type OceanFreightInputs, type OceanFreightMode } from '@/lib/tools/ocean-freight-calculator'
import { buildShareUrl, decodeShareQuery, type ShareSchema } from '@/lib/tools/share-state'

const OCEAN_SHARE_SCHEMA: ShareSchema<FormState> = {
  mode: { param: 'm', kind: 'enum', allowedValues: ['fcl', 'lcl'] as const },
  quantity: { param: 'qty', kind: 'number-string' },
  totalCbm: { param: 'cbm', kind: 'number-string' },
  totalWeightKg: { param: 'kg', kind: 'number-string' },
  containerCount: { param: 'cnt', kind: 'number-string' },
  minChargeableCbm: { param: 'mcbm', kind: 'number-string' },
  oceanFreightForeign: { param: 'frt', kind: 'number-string' },
  destinationChargeForeign: { param: 'dst', kind: 'number-string' },
  exchangeRate: { param: 'fx', kind: 'number-string' },
  originChargesCny: { param: 'org', kind: 'number-string' },
  truckingFeeCny: { param: 'trk', kind: 'number-string' },
  customsFeeCny: { param: 'cus', kind: 'number-string' },
  documentFeeCny: { param: 'doc', kind: 'number-string' },
  cargoValueCny: { param: 'val', kind: 'number-string' },
  insuranceRatePercent: { param: 'ins', kind: 'number-string' },
}

function OceanFreightCalculatorContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [initialDecoded] = useState(() => decodeShareQuery(searchParams, INITIAL_FORM, OCEAN_SHARE_SCHEMA))
  const [form, setForm] = useState<FormState>(initialDecoded.state)
  const [fromShare, setFromShare] = useState(initialDecoded.hasSharedParams)

  const inputs = useMemo<OceanFreightInputs>(() => ({
    mode: form.mode, quantity: toNumber(form.quantity), totalCbm: toNumber(form.totalCbm), totalWeightKg: toNumber(form.totalWeightKg),
    containerCount: toNumber(form.containerCount), minChargeableCbm: toNumber(form.minChargeableCbm), oceanFreightForeign: toNumber(form.oceanFreightForeign),
    destinationChargeForeign: toNumber(form.destinationChargeForeign), exchangeRate: toNumber(form.exchangeRate), originChargesCny: toNumber(form.originChargesCny),
    truckingFeeCny: toNumber(form.truckingFeeCny), customsFeeCny: toNumber(form.customsFeeCny), documentFeeCny: toNumber(form.documentFeeCny),
    cargoValueCny: toNumber(form.cargoValueCny), insuranceRatePercent: toNumber(form.insuranceRatePercent),
  }), [form])
  const result = useMemo(() => calculateOceanFreight(inputs), [inputs])
  const reset = () => { setForm(INITIAL_FORM); setFromShare(false) }
  const getShareUrl = () => buildShareUrl(pathname, form, INITIAL_FORM, OCEAN_SHARE_SCHEMA)

  const getSummaryText = () => [
    '海运费用拆分测算', `运输方式：${result.modeLabel}`, `数量：${result.quantity} 件`, `计费体积：${formatNumber(result.chargeableCbm, 3)} CBM`,
    `总毛重：${formatNumber(toNumber(form.totalWeightKg), 2)} kg`, `海运费：${formatCny(result.freightCny)}`, `目的港费用：${formatCny(result.destinationChargeCny)}`,
    `起运端费用：${formatCny(result.originSubtotalCny)}`, `保险费：${formatCny(result.insuranceFeeCny)}`, `总费用：${formatCny(result.totalCostCny)}`,
    `每CBM：${formatCny(result.perCbmCny)}`, `每件摊费：${formatCny(result.perCartonCny)}`,
  ].join('\n')
  const updateField = (field: NumericField, value: string) => setForm((current) => ({ ...current, [field]: value }))

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">海运费用拆分计算器</h1>
          <p className="text-muted-foreground">汇总海运费、起运港杂费、拖车、报关、保险和目的港费用，快速折算每件、每 CBM 与每柜成本。</p>
        </div>
        <ShareLinkButton getShareUrl={getShareUrl} size="sm" className="shrink-0" />
      </div>
      {fromShare && <SharedParamsBanner onReset={reset} />}
      <OceanFreightStats result={result} form={form} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <OceanFreightForm form={form} onFieldChange={updateField} onModeChange={(mode: OceanFreightMode) => setForm((current) => ({ ...current, mode }))} onPreset={(values) => setForm((current) => ({ ...current, ...values }))} summaryText={getSummaryText()} onReset={reset} />
        <OceanFreightResults result={result} form={form} />
      </div>
    </MobileFriendlyWrapper>
  )
}

export default function OceanFreightCalculatorPage() {
  return (
    <Suspense fallback={<ToolSuspenseFallback label="正在加载海运费用计算器…" />}>
      <OceanFreightCalculatorContent />
    </Suspense>
  )
}
