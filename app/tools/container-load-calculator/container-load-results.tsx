// 名称: 装柜计算结果
// 描述: 展示概览、混摆明细、单柜与本批利用率及柜型参数
// 路径: Globokit/app/tools/container-load-calculator/container-load-results.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import { Boxes, Container, PackageCheck, Ruler, Truck, Weight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { calculateContainerLoad, CONTAINER_SPECS, type ContainerType } from '@/lib/tools/container-load-calculator'
import { formatNumber, formatPercent } from './container-load-page-data'

type ContainerLoadResult = ReturnType<typeof calculateContainerLoad>

export function ContainerLoadStats({ result }: { result: ContainerLoadResult }) {
  const doesNotFit = !result.fitsContainer
  const isWeightLimited = result.limitingFactor === 'weight'
  const cards = [
    { label: '单箱体积', value: `${result.cartonCbm} CBM`, caption: '按外箱尺寸计算', icon: Boxes },
    { label: '总体积', value: `${result.totalCbm} CBM`, caption: `${formatNumber(result.totalWeightKg, 1)} kg 总毛重`, icon: PackageCheck },
    { label: '单柜可装', value: `${formatNumber(result.maxCartonsPerContainer)} 箱`, caption: doesNotFit ? '纸箱尺寸无法装入' : `${isWeightLimited ? '重量' : '摆放/体积'}限制`, icon: Container },
    { label: '预计柜数', value: `${result.requiredContainers} 柜`, caption: `末柜 ${formatNumber(result.lastContainerCartons)} 箱`, icon: Truck },
  ]
  return (
    <div className="grid gap-4 md:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <Card key={card.label}>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-sm font-medium">
                <Icon className="h-4 w-4" />
                {card.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <p className="text-xs text-muted-foreground">{card.caption}</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

export function ContainerLoadResults({ result, containerType }: { result: ContainerLoadResult; containerType: ContainerType }) {
  const doesNotFit = !result.fitsContainer
  const isWeightLimited = result.limitingFactor === 'weight'
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-3">
            <span>装载结果</span>
            <Badge variant={doesNotFit || isWeightLimited ? 'destructive' : 'secondary'}>
              {doesNotFit ? '无法装入' : isWeightLimited ? '重量限制' : '体积/摆放限制'}
            </Badge>
          </CardTitle>
          <CardDescription>
            {result.container.name} · 内径 {result.container.lengthCm}×{result.container.widthCm}×{result.container.heightCm} cm（门高 {result.container.doorHeightCm} cm）
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-2.5">
            <ResultRow label="主区摆放方向" value={`${result.bestOrientation.lengthCm} × ${result.bestOrientation.widthCm} × ${result.bestOrientation.heightCm} cm`} />
            <ResultRow label="主区长宽高排布" value={`${result.bestOrientation.countLength} × ${result.bestOrientation.countWidth} × ${result.bestOrientation.countHeight}（${formatNumber(result.bestOrientation.cartons)} 箱）`} />
            {result.mixedFill.enabled && (
              <ResultRow label="余量旋转补位" value={`+${formatNumber(result.mixedFill.extraCartons)} 箱`} highlight />
            )}
            <ResultRow label="按空间最多可装" value={`${formatNumber(result.maxByGeometry)} 箱/柜`} />
            <ResultRow label="按载重最多可装" value={`${formatNumber(result.maxByWeight)} 箱/柜`} />
          </div>
          {result.mixedFill.enabled && (
            <p className="rounded-md border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-xs leading-5 text-emerald-800 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-cyan-200">
              {result.mixedFill.note}
            </p>
          )}
          <div className="space-y-3">
            <UtilizationBar label="单柜满载体积利用率" value={result.singleContainerVolumeUtilizationPercent} />
            <UtilizationBar label="本批订单体积利用率" value={result.volumeUtilizationPercent} />
            <UtilizationBar label="本批订单载重利用率" value={result.weightUtilizationPercent} />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>常用柜型参数</CardTitle>
          <CardDescription>含内径尺寸、门框高度与 ISO 最大载重参考</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {Object.values(CONTAINER_SPECS).map((container) => (
            <div key={container.type} className={cn('rounded-md border p-3 text-sm', containerType === container.type ? 'border-emerald-200 bg-emerald-50/70 dark:border-cyan-300/30 dark:bg-cyan-300/10' : 'border-slate-200 dark:border-white/10')}>
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className="font-semibold">{container.name}</span>
                <span className="text-xs text-muted-foreground">{container.volumeCbm} CBM · 门高 {container.doorHeightCm} cm</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Ruler className="h-3.5 w-3.5" />{container.lengthCm}×{container.widthCm}×{container.heightCm} cm</span>
                <span className="flex items-center gap-1"><Weight className="h-3.5 w-3.5" />{formatNumber(container.maxPayloadKg)} kg</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function ResultRow({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md bg-muted/50 px-3 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn('text-right font-medium tabular-nums', highlight && 'text-emerald-700 dark:text-cyan-200')}>{value}</span>
    </div>
  )
}

function UtilizationBar({ label, value }: { label: string; value: number }) {
  const width = Math.max(0, Math.min(100, value))
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium tabular-nums">{formatPercent(value)}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}
