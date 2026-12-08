// 名称: 装柜/箱规计算器
// 描述: 根据纸箱尺寸、毛重、数量、混摆策略与柜型估算装柜数量与空间利用率，支持分享链接还原
// 路径: Globokit/app/tools/container-load-calculator/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { Suspense, useMemo, useState } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import { ContainerLoadForm } from './container-load-form'
import { INITIAL_FORM, formatNumber, toNumber, type FormState, type NumericField } from './container-load-page-data'
import { ContainerLoadResults, ContainerLoadStats } from './container-load-results'
import { ShareLinkButton, SharedParamsBanner } from '@/components/tools/share-link-button'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { ToolSuspenseFallback } from '@/components/tools/tool-suspense-fallback'
import { calculateContainerLoad, type ContainerType } from '@/lib/tools/container-load-calculator'
import { buildShareUrl, decodeShareQuery, type ShareSchema } from '@/lib/tools/share-state'

const CONTAINER_SHARE_SCHEMA: ShareSchema<FormState> = {
  lengthCm: { param: 'l', kind: 'number-string' },
  widthCm: { param: 'w', kind: 'number-string' },
  heightCm: { param: 'h', kind: 'number-string' },
  grossWeightKg: { param: 'gw', kind: 'number-string' },
  quantity: { param: 'qty', kind: 'number-string' },
  containerType: { param: 'c', kind: 'enum', allowedValues: ['20GP', '40GP', '40HQ', '45HQ'] as const },
  keepUpright: { param: 'up', kind: 'boolean' },
  allowMixedOrientation: { param: 'mix', kind: 'boolean' },
  clearanceCm: { param: 'gap', kind: 'enum', allowedValues: ['0', '1', '2'] as const },
}

function ContainerLoadCalculatorContent() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [initialDecoded] = useState(() => decodeShareQuery(searchParams, INITIAL_FORM, CONTAINER_SHARE_SCHEMA))
  const [form, setForm] = useState<FormState>(initialDecoded.state)
  const [fromShare, setFromShare] = useState(initialDecoded.hasSharedParams)

  const inputs = useMemo(() => ({
    lengthCm: toNumber(form.lengthCm),
    widthCm: toNumber(form.widthCm),
    heightCm: toNumber(form.heightCm),
    grossWeightKg: toNumber(form.grossWeightKg),
    quantity: toNumber(form.quantity),
    containerType: form.containerType,
    keepUpright: form.keepUpright,
    allowMixedOrientation: form.allowMixedOrientation,
    clearanceCm: toNumber(form.clearanceCm),
  }), [form])
  const result = useMemo(() => calculateContainerLoad(inputs), [inputs])
  const doesNotFit = result && !result.fitsContainer
  const reset = () => { setForm(INITIAL_FORM); setFromShare(false) }
  const getShareUrl = () => buildShareUrl(pathname, form, INITIAL_FORM, CONTAINER_SHARE_SCHEMA)

  const getSummaryText = () => {
    if (!result || !result.fitsContainer) return ''
    const orientation = `${result.bestOrientation.lengthCm}×${result.bestOrientation.widthCm}×${result.bestOrientation.heightCm} cm`
    return [
      `箱规: ${formatNumber(inputs.lengthCm)}×${formatNumber(inputs.widthCm)}×${formatNumber(inputs.heightCm)} cm，单箱毛重: ${formatNumber(inputs.grossWeightKg)} kg，总箱数: ${formatNumber(inputs.quantity)}`,
      `约束: ${form.keepUpright ? '保持竖直' : '允许任意旋转'} / ${form.allowMixedOrientation ? '允许余量旋转混摆' : '单一朝向'} / 间隙 ${form.clearanceCm} cm`,
      `主区摆放: ${orientation}（${result.bestOrientation.cartons} 箱）${result.mixedFill.enabled ? ` + 补位 ${result.mixedFill.extraCartons} 箱` : ''}，单柜最多: ${formatNumber(result.maxCartonsPerContainer)} 箱`,
      `需要柜数: ${result.requiredContainers} × ${result.container.name}，末柜装: ${result.lastContainerCartons} 箱`,
      `单柜满载利用率: ${result.singleContainerVolumeUtilizationPercent}%，本批体积利用率: ${result.volumeUtilizationPercent}%，载重利用率: ${result.weightUtilizationPercent}%`,
    ].join('\n')
  }
  const updateField = (field: NumericField, value: string) => setForm((current) => ({ ...current, [field]: value }))

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="mb-2 text-3xl font-bold">装柜/箱规计算器</h1>
          <p className="text-muted-foreground">按外箱尺寸、毛重、柜型、不可倒置与余量旋转混摆策略估算整柜装载数量、柜数与空间利用率。</p>
        </div>
        <ShareLinkButton getShareUrl={getShareUrl} size="sm" className="shrink-0" />
      </div>
      {fromShare && <SharedParamsBanner onReset={reset} />}
      <ContainerLoadStats result={result} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
        <ContainerLoadForm
          form={form}
          doesNotFit={doesNotFit}
          doorHeightWarning={result.doorHeightWarning}
          onFieldChange={updateField}
          onContainerChange={(containerType: ContainerType) => setForm((current) => ({ ...current, containerType }))}
          onOptionChange={(patch) => setForm((current) => ({ ...current, ...patch }))}
          onPreset={(values) => setForm((current) => ({ ...current, ...values }))}
          summaryText={getSummaryText()}
          extraActions={<ShareLinkButton getShareUrl={getShareUrl} />}
          onReset={reset}
        />
        <ContainerLoadResults result={result} containerType={form.containerType} />
      </div>
    </MobileFriendlyWrapper>
  )
}

export default function ContainerLoadCalculatorPage() {
  return (
    <Suspense fallback={<ToolSuspenseFallback label="正在加载装柜计算器…" />}>
      <ContainerLoadCalculatorContent />
    </Suspense>
  )
}
