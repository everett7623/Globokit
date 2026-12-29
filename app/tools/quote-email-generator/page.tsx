// 名称: 外贸英文报价邮件生成器页面
// 描述: 纯前端一键生成 EXW/FOB/CIF/DDP 英文报价邮件，支持阶梯单价与条款防坑核对
// 路径: Globokit/app/tools/quote-email-generator/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-29

'use client'

import { useMemo, useState } from 'react'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { EnhancedAlert } from '@/components/ui/enhanced-alert'
import {
  DEFAULT_QUOTE_EMAIL_INPUT,
  generateQuoteEmail,
  type QuoteEmailInput,
  type QuoteEmailResult,
} from '@/lib/tools/quote-email-generator'
import { QuoteEmailForm } from './quote-email-form'
import { QuoteEmailPreview } from './quote-email-preview'

export default function QuoteEmailGeneratorPage() {
  const [form, setForm] = useState<QuoteEmailInput>(DEFAULT_QUOTE_EMAIL_INPUT)

  const computation = useMemo<{ result: QuoteEmailResult | null; error: string }>(() => {
    try {
      return { result: generateQuoteEmail(form), error: '' }
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : '无法生成报价邮件，请检查参数' }
    }
  }, [form])

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">FOB/CIF 英文报价邮件生成器</h1>
        <p className="text-muted-foreground">
          按 EXW / FOB / CFR / CIF / DAP / DDP 贸易术语与 1–4 档阶梯起订量，实时生成结构清晰、无垃圾触发词的地道 B2B 英文报价邮件，并自动提示港口与收款防坑要点。
        </p>
      </div>

      {computation.error && (
        <EnhancedAlert
          type="warning"
          title="请完善报价参数"
          message={computation.error}
          action={{ label: '恢复默认示例', onClick: () => setForm(DEFAULT_QUOTE_EMAIL_INPUT) }}
          className="mb-6"
        />
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(380px,1.08fr)]">
        <QuoteEmailForm
          form={form}
          onChange={(patch) => setForm((current) => ({ ...current, ...patch }))}
          onReset={() => setForm(DEFAULT_QUOTE_EMAIL_INPUT)}
        />

        <div>
          {computation.result ? (
            <QuoteEmailPreview result={computation.result} />
          ) : (
            <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
              补齐左侧产品与阶梯价格后，此处将实时生成英文报价邮件。
            </div>
          )}
        </div>
      </div>
    </MobileFriendlyWrapper>
  )
}
