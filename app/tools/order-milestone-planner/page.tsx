// 名称: 外贸跟单关键节点倒排计划器页面
// 描述: 输入目标开船日（ETD）或到港日（ETA），自动倒推出收定金、产前样、大货完工、验货、装柜与截关排期
// 路径: Globokit/app/tools/order-milestone-planner/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-30

'use client'

import { useMemo, useState } from 'react'
import { RotateCcw, SlidersHorizontal } from 'lucide-react'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EnhancedAlert } from '@/components/ui/enhanced-alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  buildOrderMilestonePlan,
  DEFAULT_MILESTONE_INPUT,
  type MilestoneAnchorType,
  type MilestonePlanInput,
  type MilestonePlanResult,
} from '@/lib/tools/order-milestone-planner'
import { MilestoneTimeline } from './milestone-timeline'

export default function OrderMilestonePlannerPage() {
  const [form, setForm] = useState<MilestonePlanInput>(DEFAULT_MILESTONE_INPUT)

  const computation = useMemo<{ result: MilestonePlanResult | null; error: string }>(() => {
    try {
      return { result: buildOrderMilestonePlan(form), error: '' }
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : '排期计算失败，请检查输入' }
    }
  }, [form])

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">外贸跟单关键节点倒排计划器</h1>
        <p className="text-muted-foreground">
          给定客户要求的最晚开船日（ETD）或目的港到货日（ETA），自动倒推出截关、装柜、验货、大货完工、产前样确认与最晚收定金日期，一键复制同步工厂与客户。
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <SlidersHorizontal className="h-4 w-4" />
                倒排参数设置
              </CardTitle>
              <Button type="button" variant="ghost" size="sm" onClick={() => setForm(DEFAULT_MILESTONE_INPUT)}>
                <RotateCcw className="mr-1 h-3.5 w-3.5" />重置
              </Button>
            </div>
            <CardDescription>调整各环节周期，右侧实时重算全流程关键日期</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="mp-order">订单号 / 项目名称</Label>
              <Input id="mp-order" value={form.orderLabel} onChange={(e) => setForm((c) => ({ ...c, orderLabel: e.target.value }))} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="mp-anchor">目标日期类型</Label>
                <select
                  id="mp-anchor"
                  value={form.anchorType}
                  onChange={(e) => setForm((c) => ({ ...c, anchorType: e.target.value as MilestoneAnchorType }))}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="etd">按开船日 ETD 倒推</option>
                  <option value="eta">按到港日 ETA 倒推</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mp-date">目标日期</Label>
                <Input id="mp-date" type="date" value={form.targetDate} onChange={(e) => setForm((c) => ({ ...c, targetDate: e.target.value }))} />
              </div>
            </div>

            {form.anchorType === 'eta' && (
              <div className="space-y-1.5">
                <Label htmlFor="mp-transit">海运 / 空运在途天数</Label>
                <Input id="mp-transit" type="number" min={0} max={120} value={form.transitDays} onChange={(e) => setForm((c) => ({ ...c, transitDays: Number(e.target.value) }))} />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="mp-prod">大货生产（天）</Label>
                <Input id="mp-prod" type="number" min={0} max={180} value={form.productionDays} onChange={(e) => setForm((c) => ({ ...c, productionDays: Number(e.target.value) }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mp-preprod">产前样/包材（天）</Label>
                <Input id="mp-preprod" type="number" min={0} max={60} value={form.preProductionDays} onChange={(e) => setForm((c) => ({ ...c, preProductionDays: Number(e.target.value) }))} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="space-y-1.5">
                <Label htmlFor="mp-inspect" className="text-xs">验货整改</Label>
                <Input id="mp-inspect" type="number" min={0} max={21} value={form.inspectionDays} onChange={(e) => setForm((c) => ({ ...c, inspectionDays: Number(e.target.value) }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mp-stuff" className="text-xs">装柜进港</Label>
                <Input id="mp-stuff" type="number" min={0} max={14} value={form.stuffingLeadDays} onChange={(e) => setForm((c) => ({ ...c, stuffingLeadDays: Number(e.target.value) }))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="mp-cutoff" className="text-xs">截关提前</Label>
                <Input id="mp-cutoff" type="number" min={0} max={14} value={form.customsCutOffDays} onChange={(e) => setForm((c) => ({ ...c, customsCutOffDays: Number(e.target.value) }))} />
              </div>
            </div>

            <button
              type="button"
              aria-pressed={form.skipWeekends}
              onClick={() => setForm((c) => ({ ...c, skipWeekends: !c.skipWeekends }))}
              className={`w-full rounded-md border px-3 py-2 text-left text-xs font-medium transition-colors ${
                form.skipWeekends
                  ? 'border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-cyan-100'
                  : 'border-slate-200 text-slate-600 dark:border-white/15 dark:text-slate-300'
              }`}
            >
              {form.skipWeekends ? '✓ ' : ''}关键执行节点自动避开周六/周日（遇周末前移至周五）
            </button>

            {computation.error && <EnhancedAlert type="error" title="参数有误" message={computation.error} />}
          </CardContent>
        </Card>

        <div>{computation.result && <MilestoneTimeline result={computation.result} />}</div>
      </div>
    </MobileFriendlyWrapper>
  )
}
