// 名称: 装柜计算表单
// 描述: 展示纸箱尺寸、柜型、不可倒置、混摆补位与装柜间隙控件
// 路径: Globokit/app/tools/container-load-calculator/container-load-form.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import type { ReactNode } from 'react'
import { Info, RotateCcw } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { MobileButtonGroup } from '@/components/tools/mobile-friendly-wrapper'
import { CONTAINER_SPECS, type ContainerType } from '@/lib/tools/container-load-calculator'
import {
  CLEARANCE_OPTIONS,
  CONTAINER_PRESETS,
  type ClearanceChoice,
  type FormState,
  type NumericField,
} from './container-load-page-data'

interface ContainerLoadFormProps {
  form: FormState
  doesNotFit: boolean
  doorHeightWarning: boolean
  onFieldChange: (field: NumericField, value: string) => void
  onContainerChange: (value: ContainerType) => void
  onOptionChange: (patch: Partial<Pick<FormState, 'keepUpright' | 'allowMixedOrientation' | 'clearanceCm'>>) => void
  onPreset: (values: Partial<FormState>) => void
  summaryText: string
  extraActions?: ReactNode
  onReset: () => void
}

export function ContainerLoadForm(props: ContainerLoadFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>装柜参数</CardTitle>
        <CardDescription>输入外箱尺寸与订单箱数，支持同层旋转混摆补位、不可倒置与纸箱膨胀间隙</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {CONTAINER_PRESETS.map((preset) => (
            <Button key={preset.label} type="button" variant="outline" size="sm" onClick={() => props.onPreset(preset.values)}>
              {preset.label}
            </Button>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <NumberField field="lengthCm" label="外箱长" suffix="cm" value={props.form.lengthCm} onValueChange={props.onFieldChange} />
          <NumberField field="widthCm" label="外箱宽" suffix="cm" value={props.form.widthCm} onValueChange={props.onFieldChange} />
          <NumberField field="heightCm" label="外箱高" suffix="cm" value={props.form.heightCm} onValueChange={props.onFieldChange} />
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <NumberField field="grossWeightKg" label="单箱毛重" suffix="kg" step="0.1" value={props.form.grossWeightKg} onValueChange={props.onFieldChange} />
          <NumberField field="quantity" label="总箱数" suffix="箱" value={props.form.quantity} onValueChange={props.onFieldChange} />
          <div className="space-y-2">
            <Label htmlFor="containerType">柜型</Label>
            <Select value={props.form.containerType} onValueChange={(value) => props.onContainerChange(value as ContainerType)}>
              <SelectTrigger id="containerType" className="h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.values(CONTAINER_SPECS).map((container) => (
                  <SelectItem key={container.type} value={container.type}>{container.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-md border bg-muted/20 px-3 py-2.5 text-sm">
            <input
              type="checkbox"
              checked={props.form.allowMixedOrientation}
              onChange={(event) => props.onOptionChange({ allowMixedOrientation: event.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
            <span>余量旋转 90° 混摆</span>
          </label>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-md border bg-muted/20 px-3 py-2.5 text-sm">
            <input
              type="checkbox"
              checked={props.form.keepUpright}
              onChange={(event) => props.onOptionChange({ keepUpright: event.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
            <span>保持竖直（不可倒置）</span>
          </label>
          <div className="space-y-1">
            <Label htmlFor="clearanceCm" className="sr-only">纸箱膨胀间隙</Label>
            <Select
              value={props.form.clearanceCm}
              onValueChange={(value) => props.onOptionChange({ clearanceCm: value as ClearanceChoice })}
            >
              <SelectTrigger id="clearanceCm" className="h-11 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CLEARANCE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>实际装柜纸箱常有 0.5–1 cm 鼓包，正式订舱建议切换「1 cm 常规纸箱膨胀」复核；托盘出货请改用托盘装载计算器。</AlertDescription>
        </Alert>
        {props.doesNotFit && (
          <Alert variant="destructive">
            <Info className="h-4 w-4" />
            <AlertDescription>
              {props.doorHeightWarning
                ? '单箱高度超过所选柜型的门框高度，无法直接装入，请取消「保持竖直」或改用高柜。'
                : '当前纸箱在所选约束下无法装入柜型内尺寸，请调整箱规或柜型。'}
            </AlertDescription>
          </Alert>
        )}
        <MobileButtonGroup>
          <EnhancedCopyButton text={props.summaryText} disabled={props.doesNotFit}>
            复制测算摘要
          </EnhancedCopyButton>
          {props.extraActions}
          <Button type="button" variant="outline" onClick={props.onReset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            重置
          </Button>
        </MobileButtonGroup>
      </CardContent>
    </Card>
  )
}

interface NumberFieldProps {
  field: NumericField
  label: string
  suffix: string
  value: string
  onValueChange: (field: NumericField, value: string) => void
  step?: string
}

function NumberField({ field, label, suffix, value, onValueChange, step = '1' }: NumberFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={field}>{label}</Label>
      <div className="relative">
        <Input
          id={field}
          type="text"
          inputMode={step === '1' ? 'numeric' : 'decimal'}
          pattern="[0-9]*[.]?[0-9]*"
          value={value}
          onChange={(event) => onValueChange(field, event.target.value)}
          className="h-11 pr-20 font-medium leading-normal tabular-nums"
        />
        <span className="pointer-events-none absolute inset-y-0 right-4 flex max-w-14 items-center justify-end text-right text-xs text-muted-foreground">
          {suffix}
        </span>
      </div>
    </div>
  )
}
