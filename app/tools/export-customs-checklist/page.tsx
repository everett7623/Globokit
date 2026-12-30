// 名称: 出口报关与单证要素自查清单页面
// 描述: 按贸易方式、运输渠道与货物特殊属性动态生成报关前自查清单，支持本地勾选与一键复制核对单
// 路径: Globokit/app/tools/export-customs-checklist/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-30

'use client'

import { useMemo, useState } from 'react'
import { ClipboardCheck } from 'lucide-react'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import {
  buildCustomsChecklist,
  DEFAULT_CUSTOMS_INPUT,
  type CustomsChecklistInput,
  type CustomsShippingMode,
  type CustomsTradeMode,
} from '@/lib/tools/export-customs-checklist'
import { CustomsChecklistView } from './customs-checklist-view'

const FLAG_OPTIONS: Array<{ key: keyof Pick<CustomsChecklistInput, 'needsTaxRebate' | 'needsInspection' | 'hasWoodPackaging' | 'hasBrandOrIp' | 'isBatteryOrHazmat'>; label: string; hint: string }> = [
  { key: 'needsTaxRebate', label: '申请出口退税', hint: '核对进项专票与备案单证' },
  { key: 'needsInspection', label: '法定商检商品（监管条件 B）', hint: '提前办理电子底账数据号' },
  { key: 'hasWoodPackaging', label: '含实木包装 / 木托盘', hint: '须带 IPPC 熏蒸标识或换胶合板' },
  { key: 'hasBrandOrIp', label: '印有品牌 LOGO / 授权 IP', hint: '核查海关知识产权备案与授权书' },
  { key: 'isBatteryOrHazmat', label: '含锂电池 / 液体粉末 / 危品', hint: '备齐 MSDS、UN38.3 与鉴定报告' },
]

export default function ExportCustomsChecklistPage() {
  const [form, setForm] = useState<CustomsChecklistInput>(DEFAULT_CUSTOMS_INPUT)
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set())

  const result = useMemo(() => buildCustomsChecklist(form), [form])

  const toggleItem = (id: string) => {
    setCheckedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">出口报关与单证要素自查清单</h1>
        <p className="text-muted-foreground">
          出货报关前 5 分钟逐项核对：按贸易方式、运输渠道与商检/熏蒸/品牌/带电属性动态生成必检项与风控提醒，一键复制发给报关行或跟单团队。
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardCheck className="h-4 w-4" />
              配置本票出货属性
            </CardTitle>
            <CardDescription>勾选当前订单涉及的条件，右侧自动增减合规检查项</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="customs-trade-mode">贸易 / 监管方式</Label>
              <select
                id="customs-trade-mode"
                value={form.tradeMode}
                onChange={(e) => setForm((c) => ({ ...c, tradeMode: e.target.value as CustomsTradeMode }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="general-0110">一般贸易（0110）</option>
                <option value="cbec-9710">跨境电商 B2B 直接出口（9710）</option>
                <option value="cbec-9810">跨境电商出口海外仓（9810）</option>
                <option value="sample">货样广告品 / 商业样品</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="customs-shipping-mode">运输方式</Label>
              <select
                id="customs-shipping-mode"
                value={form.shippingMode}
                onChange={(e) => setForm((c) => ({ ...c, shippingMode: e.target.value as CustomsShippingMode }))}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="sea">海运（FCL / LCL）</option>
                <option value="air">空运（Air Cargo）</option>
                <option value="express">国际快递（DHL / FedEx / UPS）</option>
              </select>
            </div>

            <div className="space-y-2 pt-1">
              <Label>特殊合规属性（多选）</Label>
              {FLAG_OPTIONS.map((opt) => {
                const active = form[opt.key]
                return (
                  <button
                    key={opt.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setForm((c) => ({ ...c, [opt.key]: !c[opt.key] }))}
                    className={`w-full rounded-md border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-cyan-100'
                        : 'border-slate-200 text-slate-700 hover:border-emerald-300 dark:border-white/15 dark:text-slate-300'
                    }`}
                  >
                    <p className="text-xs font-semibold">{active ? '✓ ' : ''}{opt.label}</p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{opt.hint}</p>
                  </button>
                )
              })}
            </div>
          </CardContent>
        </Card>

        <CustomsChecklistView
          result={result}
          checkedIds={checkedIds}
          onToggle={toggleItem}
          onCheckAll={() => setCheckedIds(new Set(result.items.map((i) => i.id)))}
          onClearChecked={() => setCheckedIds(new Set())}
        />
      </div>
    </MobileFriendlyWrapper>
  )
}
