// 名称: 空运/快递计费重计算器
// 描述: 根据外箱尺寸、毛重、净重、泡重系数和运价估算空运快递计费重量与费用，支持分享链接还原
// 路径: Globokit/app/tools/air-freight-calculator/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { Suspense, useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { AirFreightForm } from './air-freight-form'
import { INITIAL_FORM, formatMoney, formatNumber, toNumber, type DivisorChoice, type FormState, type NumericField } from './air-freight-page-data'
import { AirFreightResults, AirFreightStats } from './air-freight-results'
import { ShareLinkButton, SharedParamsBanner } from '@/components/tools/share-link-button'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { ToolSuspenseFallback } from '@/components/tools/tool-suspense-fallback'
import { AIR_FREIGHT_DIVISORS, calculateAirFreight } from '@/lib/tools/air-freight-calculator'
import { buildShareUrl, decodeShareQuery, type ShareSchema } from '@/lib/tools/share-state'

const AIR_SHARE_SCHEMA: ShareSchema<FormState> = {
  lengthCm: { param: 'l', kind: 'number-string' },
  widthCm: { param: 'w', kind: 'number-string' },
  heightCm: { param: 'h', kind: 'number-string' },
  grossWeightKg: { param: 'gw', kind: 'number-string' },
  netWeightKg: { param: 'nw', kind: 'number-string' },
  quantity: { param: 'qty', kind: 'number-string' },
  divisorChoice: { param: 'dc', kind: 'enum', allowedValues: ['express', 'air', 'custom'] as const },
  divisor: { param: 'div', kind: 'number-string' },
  ratePerKg: { param: 'rate', kind: 'number-string' },
  minCharge: { param: 'min', kind: 'number-string' },
  fuelSurchargePercent: { param: 'fuel', kind: 'number-string' },
  handlingFee: { param: 'hf', kind: 'number-string' },
}

function AirFreightCalculatorContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [initialDecoded] = useState(() => decodeShareQuery(searchParams, INITIAL_FORM, AIR_SHARE_SCHEMA))
  const [form, setForm] = useState<FormState>(initialDecoded.state)
  const [fromShare, setFromShare] = useState(initialDecoded.hasSharedParams)

  const inputs = useMemo(() => ({
    lengthCm: toNumber(form.lengthCm), widthCm: toNumber(form.widthCm), heightCm: toNumber(form.heightCm), grossWeightKg: toNumber(form.grossWeightKg),
    netWeightKg: toNumber(form.netWeightKg), quantity: toNumber(form.quantity), divisor: toNumber(form.divisor), ratePerKg: toNumber(form.ratePerKg),
    minCharge: toNumber(form.minCharge), fuelSurchargePercent: toNumber(form.fuelSurchargePercent), handlingFee: toNumber(form.handlingFee),
  }), [form])
  const result = useMemo(() => calculateAirFreight(inputs), [inputs])
  const volumetric = result.billingBasis === 'volumetric'
  const divisorNote = form.divisorChoice === 'custom' ? '自定义泡重口径' : AIR_FREIGHT_DIVISORS[form.divisorChoice].note
  const reset = () => { setForm(INITIAL_FORM); setFromShare(false) }
  const getShareUrl = () => buildShareUrl(pathname, form, INITIAL_FORM, AIR_SHARE_SCHEMA)

  const getSummaryText = () => [
    '空运/快递计费重测算', `箱规：${form.lengthCm} x ${form.widthCm} x ${form.heightCm} cm`, `单箱毛重：${form.grossWeightKg} kg`, `单箱净重：${form.netWeightKg} kg`, `箱数：${form.quantity} 箱`, `泡重系数：${form.divisor}`,
    `单箱体积：${result.cartonCbm} CBM`, `总体积：${result.totalCbm} CBM`, `总毛重：${formatNumber(result.actualWeightKg, 2)} kg`, `总净重：${formatNumber(result.netWeightKg, 2)} kg`, `总体积重：${formatNumber(result.volumetricWeightKg, 2)} kg`,
    `计费重量：${formatNumber(result.chargeableWeightKg, 2)} kg`, `计费依据：${volumetric ? '体积重' : '毛重'}`, `基础运费：${formatMoney(result.baseFreight)}`, `燃油附加：${formatMoney(result.fuelSurcharge)}`, `操作费：${formatMoney(result.handlingFee)}`, `费用合计：${formatMoney(result.totalCharge)}`, `单箱费用：${formatMoney(result.unitCharge)}`,
  ].join('\n')

  const updateField = (field: NumericField, value: string) => setForm((current) => ({ ...current, [field]: value, ...(field === 'divisor' ? { divisorChoice: 'custom' as DivisorChoice } : {}) }))
  const updateDivisorChoice = (choice: DivisorChoice) => setForm((current) => ({ ...current, divisorChoice: choice, ...(choice === 'custom' ? {} : { divisor: String(AIR_FREIGHT_DIVISORS[choice].value) }) }))

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">空运/快递计费重计算器</h1>
          <p className="text-muted-foreground">按箱规、毛重、净重、泡重系数和运价估算空运快递计费重量、抛重差与费用</p>
        </div>
        <ShareLinkButton getShareUrl={getShareUrl} size="sm" className="shrink-0" />
      </div>
      {fromShare && <SharedParamsBanner onReset={reset} />}
      <AirFreightStats result={result} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <AirFreightForm
          form={form}
          divisorNote={divisorNote}
          onFieldChange={updateField}
          onDivisorChoice={updateDivisorChoice}
          onPreset={(values) => setForm((current) => ({ ...current, ...values }))}
          summaryText={getSummaryText()}
          onReset={reset}
        />
        <AirFreightResults result={result} />
      </div>
    </MobileFriendlyWrapper>
  )
}

export default function AirFreightCalculatorPage() {
  return (
    <Suspense fallback={<ToolSuspenseFallback label="正在加载空运计费重计算器…" />}>
      <AirFreightCalculatorContent />
    </Suspense>
  )
}
