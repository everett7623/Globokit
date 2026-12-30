// 名称: 出口报关自查清单渲染组件
// 描述: 分组展示报关前必检与建议核对项、勾选进度与高危风控提示
// 路径: Globokit/app/tools/export-customs-checklist/customs-checklist-view.tsx
// 作者: everettlabs
// 更新时间: 2026-12-30

'use client'

import { AlertTriangle, CheckSquare, Copy, RotateCcw, Square } from 'lucide-react'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  buildCustomsChecklistSummary,
  type ChecklistGroup,
  type CustomsChecklistResult,
} from '@/lib/tools/export-customs-checklist'

interface CustomsChecklistViewProps {
  result: CustomsChecklistResult
  checkedIds: ReadonlySet<string>
  onToggle: (id: string) => void
  onCheckAll: () => void
  onClearChecked: () => void
}

const GROUPS: ChecklistGroup[] = ['单证齐套', '规范申报与 HS', '检验检疫与合规', '退税与风控']

export function CustomsChecklistView({
  result,
  checkedIds,
  onToggle,
  onCheckAll,
  onClearChecked,
}: CustomsChecklistViewProps) {
  const completed = result.items.filter((item) => checkedIds.has(item.id)).length
  const requiredCompleted = result.items.filter((item) => item.required && checkedIds.has(item.id)).length
  const summaryText = buildCustomsChecklistSummary(result, checkedIds)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-lg">
                核对进度：<span className="font-mono tabular-nums">{completed}/{result.items.length}</span>
              </CardTitle>
              <CardDescription>
                {result.tradeModeLabel} · {result.shippingModeLabel}（必检项已完成 {requiredCompleted}/{result.requiredCount}）
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onCheckAll}>全部勾选</Button>
              <Button type="button" variant="ghost" size="sm" onClick={onClearChecked}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />清空勾选
              </Button>
              <EnhancedCopyButton text={summaryText} variant="default" size="sm">
                <Copy className="mr-1.5 h-4 w-4" />复制核对单
              </EnhancedCopyButton>
            </div>
          </div>
        </CardHeader>
        {result.riskAlerts.length > 0 && (
          <CardContent className="pt-0">
            <div className="space-y-2 rounded-md border border-amber-200 bg-amber-50/75 p-3.5 dark:border-amber-500/30 dark:bg-amber-500/10">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4" />
                重点合规风险提醒
              </p>
              <ul className="space-y-1 text-xs leading-5 text-amber-900/90 dark:text-amber-100/90">
                {result.riskAlerts.map((alert) => (
                  <li key={alert}>• {alert}</li>
                ))}
              </ul>
            </div>
          </CardContent>
        )}
      </Card>

      {GROUPS.map((group) => {
        const groupItems = result.items.filter((item) => item.group === group)
        if (groupItems.length === 0) return null
        return (
          <Card key={group}>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{group}（{groupItems.length}）</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {groupItems.map((item) => {
                const isChecked = checkedIds.has(item.id)
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggle(item.id)}
                    aria-pressed={isChecked}
                    className={`flex w-full items-start gap-3 rounded-md border p-3 text-left transition-colors ${
                      isChecked
                        ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/10'
                        : 'border-slate-200 bg-white/85 hover:border-emerald-300 dark:border-white/10 dark:bg-slate-950/50'
                    }`}
                  >
                    {isChecked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-300" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-sm font-medium ${isChecked ? 'line-through text-slate-500' : 'text-slate-950 dark:text-white'}`}>
                          {item.title}
                        </span>
                        <Badge variant={item.required ? 'destructive' : 'secondary'} className="text-[11px]">
                          {item.required ? '必检' : '建议'}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{item.detail}</p>
                    </div>
                  </button>
                )
              })}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
