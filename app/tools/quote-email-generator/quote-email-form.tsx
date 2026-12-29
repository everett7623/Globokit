// 名称: 外贸英文报价邮件表单组件
// 描述: 配置报价邮件语气、买方信息、贸易术语、阶梯单价、交期与付款条件
// 路径: Globokit/app/tools/quote-email-generator/quote-email-form.tsx
// 作者: everettlabs
// 更新时间: 2026-12-29

'use client'

import { Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  PAYMENT_PRESETS,
  type QuoteCurrency,
  type QuoteEmailInput,
  type QuoteEmailStyle,
  type QuoteIncoterm,
  type QuotePriceTier,
} from '@/lib/tools/quote-email-generator'

interface QuoteEmailFormProps {
  form: QuoteEmailInput
  onChange: (patch: Partial<QuoteEmailInput>) => void
  onReset: () => void
}

const STYLE_OPTIONS: Array<{ value: QuoteEmailStyle; label: string }> = [
  { value: 'formal', label: '首次正式报价' },
  { value: 'tiered', label: '阶梯放量引导' },
  { value: 'repeat', label: '老客户返单更新' },
]

const INCOTERMS: QuoteIncoterm[] = ['EXW', 'FOB', 'CFR', 'CIF', 'DAP', 'DDP']
const CURRENCIES: QuoteCurrency[] = ['USD', 'EUR', 'GBP', 'CNY']

export function QuoteEmailForm({ form, onChange, onReset }: QuoteEmailFormProps) {
  const updateTier = (index: number, patch: Partial<QuotePriceTier>) => {
    const next = form.tiers.map((item, idx) => (idx === index ? { ...item, ...patch } : item))
    onChange({ tiers: next })
  }

  const addTier = () => {
    if (form.tiers.length >= 4) return
    const last = form.tiers[form.tiers.length - 1] ?? { moq: 1000, unit: 'pcs', unitPrice: 5 }
    onChange({
      tiers: [
        ...form.tiers,
        { moq: last.moq * 2, unit: last.unit, unitPrice: Math.max(0.01, Number((last.unitPrice * 0.95).toFixed(2))) },
      ],
    })
  }

  const removeTier = (index: number) => {
    if (form.tiers.length <= 1) return
    onChange({ tiers: form.tiers.filter((_, idx) => idx !== index) })
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-lg">配置报价要素</CardTitle>
            <CardDescription>填写产品、贸易术语与阶梯单价，右侧实时生成商务英文邮件</CardDescription>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            重置示例
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label>邮件场景与语气</Label>
          <div className="grid grid-cols-3 gap-2">
            {STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={form.style === opt.value}
                onClick={() => onChange({ style: opt.value })}
                className={`h-9 rounded-md border text-xs font-medium transition-colors ${
                  form.style === opt.value
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-cyan-200'
                    : 'border-slate-200 text-slate-600 hover:border-emerald-300 dark:border-white/15 dark:text-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="qe-buyer">客户称呼（Buyer Name）</Label>
            <Input id="qe-buyer" value={form.buyerName} onChange={(e) => onChange({ buyerName: e.target.value })} placeholder="Alex Morgan" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qe-company">客户公司（可选）</Label>
            <Input id="qe-company" value={form.buyerCompany} onChange={(e) => onChange({ buyerCompany: e.target.value })} placeholder="Nordic Homeware GmbH" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="qe-product">产品名称与核心规格</Label>
          <Input id="qe-product" value={form.productName} onChange={(e) => onChange({ productName: e.target.value })} placeholder="304 Stainless Steel Vacuum Tumbler (20oz)" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="qe-incoterm">贸易术语</Label>
            <select id="qe-incoterm" value={form.incoterm} onChange={(e) => onChange({ incoterm: e.target.value as QuoteIncoterm })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              {INCOTERMS.map((term) => <option key={term} value={term}>{term}</option>)}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qe-port">港口 / 城市</Label>
            <Input id="qe-port" value={form.portOrCity} onChange={(e) => onChange({ portOrCity: e.target.value })} placeholder="Ningbo / Hamburg" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qe-currency">币种</Label>
            <select id="qe-currency" value={form.currency} onChange={(e) => onChange({ currency: e.target.value as QuoteCurrency })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              {CURRENCIES.map((cur) => <option key={cur} value={cur}>{cur}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>阶梯起订量与单价（最多 4 档）</Label>
            {form.tiers.length < 4 && (
              <Button type="button" variant="outline" size="sm" onClick={addTier} className="h-7 text-xs">
                <Plus className="mr-1 h-3.5 w-3.5" />新增阶梯
              </Button>
            )}
          </div>
          <div className="space-y-2">
            {form.tiers.map((tier, idx) => (
              <div key={idx} className="grid grid-cols-[1fr_76px_1fr_36px] items-center gap-2">
                <Input type="number" min={1} aria-label={`第 ${idx + 1} 档起订量`} value={tier.moq} onChange={(e) => updateTier(idx, { moq: Number(e.target.value) })} placeholder="MOQ" />
                <Input aria-label={`第 ${idx + 1} 档单位`} value={tier.unit} onChange={(e) => updateTier(idx, { unit: e.target.value })} placeholder="pcs" />
                <Input type="number" step="0.01" min={0.01} aria-label={`第 ${idx + 1} 档单价`} value={tier.unitPrice} onChange={(e) => updateTier(idx, { unitPrice: Number(e.target.value) })} placeholder="单价" />
                <Button type="button" variant="ghost" size="sm" disabled={form.tiers.length <= 1} onClick={() => removeTier(idx)} aria-label="删除该档" className="h-9 w-9 p-0">
                  <Trash2 className="h-4 w-4 text-slate-400" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="qe-lead">生产交期（天）</Label>
            <Input id="qe-lead" type="number" min={1} max={365} value={form.leadTimeDays} onChange={(e) => onChange({ leadTimeDays: Number(e.target.value) })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="qe-valid">报价有效期（天）</Label>
            <Input id="qe-valid" type="number" min={1} max={180} value={form.validityDays} onChange={(e) => onChange({ validityDays: Number(e.target.value) })} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="qe-payment">付款条件（Payment Terms）</Label>
          <select value={PAYMENT_PRESETS.includes(form.paymentTerms as (typeof PAYMENT_PRESETS)[number]) ? form.paymentTerms : 'custom'} onChange={(e) => { if (e.target.value !== 'custom') onChange({ paymentTerms: e.target.value }) }} className="mb-1.5 flex h-9 w-full rounded-md border border-input bg-background px-3 text-xs">
            {PAYMENT_PRESETS.map((preset) => <option key={preset} value={preset}>{preset}</option>)}
            <option value="custom">自定义付款条款...</option>
          </select>
          <Input id="qe-payment" value={form.paymentTerms} onChange={(e) => onChange({ paymentTerms: e.target.value })} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="qe-note">卖点 / 认证 / 包装说明（可选）</Label>
          <Textarea id="qe-note" rows={2} value={form.highlightNote} onChange={(e) => onChange({ highlightNote: e.target.value })} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="qe-sender">发件人落款</Label>
          <Input id="qe-sender" value={form.senderName} onChange={(e) => onChange({ senderName: e.target.value })} />
        </div>
      </CardContent>
    </Card>
  )
}
