// 名称: 英文版外贸沟通工具交互组件
// 描述: 复用纯函数算法，为 /en 提供全英文开发信垃圾词检测与 FOB/CIF 报价邮件实时生成交互
// 路径: Globokit/components/en/en-communication-tools.tsx
// 作者: everettlabs
// 更新时间: 2026-12-30

'use client'

import { useMemo, useState } from 'react'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  analyzeColdEmail,
  SAMPLE_CLEAN_EMAIL,
  SAMPLE_RISKY_EMAIL,
} from '@/lib/tools/email-spam-checker'
import {
  DEFAULT_QUOTE_EMAIL_INPUT,
  generateQuoteEmail,
  type QuoteCurrency,
  type QuoteEmailStyle,
  type QuoteIncoterm,
} from '@/lib/tools/quote-email-generator'

const LEVEL_BADGE = {
  safe: { label: 'Low Spam Risk', className: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300' },
  caution: { label: 'Moderate Risk', className: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300' },
  'high-risk': { label: 'High Spam Risk', className: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300' },
} as const

export function EnEmailSpamChecker() {
  const [subject, setSubject] = useState(SAMPLE_RISKY_EMAIL.subject)
  const [body, setBody] = useState(SAMPLE_RISKY_EMAIL.body)

  const calc = useMemo(() => {
    try {
      return { result: analyzeColdEmail({ subject, body }), error: '' }
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : 'Enter subject or body to scan.' }
    }
  }, [subject, body])

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">Cold Email Draft</CardTitle>
            <div className="flex gap-1.5">
              <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => { setSubject(SAMPLE_RISKY_EMAIL.subject); setBody(SAMPLE_RISKY_EMAIL.body) }}>
                Risky Sample
              </Button>
              <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => { setSubject(SAMPLE_CLEAN_EMAIL.subject); setBody(SAMPLE_CLEAN_EMAIL.body) }}>
                Clean Sample
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Subject Line</Label>
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Custom CNC parts for..." />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Email Body</Label>
            <Textarea rows={8} value={body} onChange={(e) => setBody(e.target.value)} className="font-mono text-xs" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-base">Deliverability Score</CardTitle></CardHeader>
        <CardContent className="space-y-3 text-sm">
          {calc.result ? (
            <>
              <div className="flex items-center justify-between rounded-md border p-3">
                <Badge variant="outline" className={LEVEL_BADGE[calc.result.level].className}>
                  {LEVEL_BADGE[calc.result.level].label}
                </Badge>
                <span className="font-mono text-3xl font-bold tabular-nums">{calc.result.score} / 100</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded border p-2">Subject: <strong className="font-mono">{calc.result.metrics.subjectLength} chars</strong></div>
                <div className="rounded border p-2">Words: <strong className="font-mono">{calc.result.metrics.bodyWords}</strong></div>
                <div className="rounded border p-2">ALL CAPS: <strong className="font-mono">{calc.result.metrics.uppercaseRatio}%</strong></div>
                <div className="rounded border p-2">Links / Short: <strong className="font-mono">{calc.result.metrics.linkCount} / {calc.result.metrics.shortLinkCount}</strong></div>
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">Trigger Phrases Detected ({calc.result.matches.length})</p>
                {calc.result.matches.length === 0 ? (
                  <p className="text-xs text-emerald-700 dark:text-emerald-300">No common spam trigger words detected.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {calc.result.matches.map((m) => (
                      <Badge key={m.phrase} variant="destructive" className="font-mono text-[11px]">{m.phrase} (-{m.penalty})</Badge>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Structural warnings: <strong>{calc.result.issues.length}</strong> (fake RE:, short links, caps ratio, exclamation density).
              </p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground">{calc.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function EnQuoteEmailGenerator() {
  const [style, setStyle] = useState<QuoteEmailStyle>('formal')
  const [buyerName, setBuyerName] = useState(DEFAULT_QUOTE_EMAIL_INPUT.buyerName)
  const [productName, setProductName] = useState(DEFAULT_QUOTE_EMAIL_INPUT.productName)
  const [incoterm, setIncoterm] = useState<QuoteIncoterm>('FOB')
  const [portOrCity, setPortOrCity] = useState('Ningbo')
  const [currency, setCurrency] = useState<QuoteCurrency>('USD')
  const [moq, setMoq] = useState('500')
  const [unitPrice, setUnitPrice] = useState('4.85')
  const [leadDays, setLeadDays] = useState('25')
  const [validityDays, setValidityDays] = useState('15')

  const calc = useMemo(() => {
    try {
      return {
        result: generateQuoteEmail({
          ...DEFAULT_QUOTE_EMAIL_INPUT,
          style,
          buyerName,
          productName,
          incoterm,
          portOrCity,
          currency,
          tiers: [{ moq: Number(moq) || 0, unit: 'pcs', unitPrice: Number(unitPrice) || 0 }],
          leadTimeDays: Number(leadDays) || 0,
          validityDays: Number(validityDays) || 0,
        }),
        error: '',
      }
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : 'Check input values.' }
    }
  }, [style, buyerName, productName, incoterm, portOrCity, currency, moq, unitPrice, leadDays, validityDays])

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">Quotation Parameters</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Tone / Style</Label>
            <select value={style} onChange={(e) => setStyle(e.target.value as QuoteEmailStyle)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              <option value="formal">Formal First Quote</option>
              <option value="tiered">Tiered Volume Offer</option>
              <option value="repeat">Repeat Buyer Update</option>
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Buyer Name</Label>
            <Input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className="h-9 text-xs" />
          </div>
          <div className="col-span-2 space-y-1">
            <Label className="text-xs">Product & Spec</Label>
            <Input value={productName} onChange={(e) => setProductName(e.target.value)} className="h-9 text-xs" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Incoterm</Label>
            <select value={incoterm} onChange={(e) => setIncoterm(e.target.value as QuoteIncoterm)} className="h-9 w-full rounded-md border bg-background px-2 text-xs">
              {(['EXW', 'FOB', 'CFR', 'CIF', 'DAP', 'DDP'] as const).map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Port / City</Label>
            <Input value={portOrCity} onChange={(e) => setPortOrCity(e.target.value)} className="h-9 text-xs" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Currency & Unit Price</Label>
            <div className="flex gap-1.5">
              <select value={currency} onChange={(e) => setCurrency(e.target.value as QuoteCurrency)} className="h-9 rounded-md border bg-background px-2 text-xs">
                {(['USD', 'EUR', 'GBP', 'CNY'] as const).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <Input type="number" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="h-9 text-xs" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">MOQ (pcs)</Label>
            <Input type="number" value={moq} onChange={(e) => setMoq(e.target.value)} className="h-9 text-xs" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Lead Time (days)</Label>
            <Input type="number" value={leadDays} onChange={(e) => setLeadDays(e.target.value)} className="h-9 text-xs" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Validity (days)</Label>
            <Input type="number" value={validityDays} onChange={(e) => setValidityDays(e.target.value)} className="h-9 text-xs" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">Generated Email</CardTitle>
            {calc.result && (
              <EnhancedCopyButton text={calc.result.fullEmailText} variant="outline" size="sm" className="h-7 text-xs">
                Copy Email
              </EnhancedCopyButton>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {calc.result ? (
            <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-md border bg-slate-50 p-3 font-mono text-xs leading-5 dark:bg-slate-950/70">
              {calc.result.fullEmailText}
            </pre>
          ) : (
            <p className="text-xs text-red-600">{calc.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
