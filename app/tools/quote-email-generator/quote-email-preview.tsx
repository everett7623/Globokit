// 名称: 外贸英文报价邮件预览与条款自查面板
// 描述: 展示生成的英文报价邮件主题、正文、一键复制入口及贸易条款防坑检查清单
// 路径: Globokit/app/tools/quote-email-generator/quote-email-preview.tsx
// 作者: everettlabs
// 更新时间: 2026-12-29

'use client'

import Link from 'next/link'
import { AlertTriangle, CheckCircle2, Copy, MailCheck } from 'lucide-react'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { QuoteEmailResult } from '@/lib/tools/quote-email-generator'

interface QuoteEmailPreviewProps {
  result: QuoteEmailResult
}

export function QuoteEmailPreview({ result }: QuoteEmailPreviewProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg">
                <MailCheck className="h-5 w-5 text-emerald-600 dark:text-cyan-300" />
                英文报价邮件预览
              </CardTitle>
              <CardDescription>已避开常见反垃圾触发词，可直接复制发送或微调</CardDescription>
            </div>
            <Badge variant="outline" className="font-mono text-xs">{result.termLine}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-md border bg-slate-50/90 p-3 dark:bg-slate-900/60">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">Subject（邮件主题）</span>
              <EnhancedCopyButton text={result.subject} variant="ghost" size="sm" className="h-7 text-xs">
                复制主题
              </EnhancedCopyButton>
            </div>
            <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">{result.subject}</p>
          </div>

          <pre className="overflow-x-auto whitespace-pre-wrap rounded-md border bg-white p-4 font-mono text-xs leading-6 text-slate-800 dark:bg-slate-950/80 dark:text-slate-200">
            {result.body}
          </pre>

          <div className="flex flex-wrap items-center gap-2">
            <EnhancedCopyButton text={result.body} variant="default" size="sm">
              <Copy className="mr-1.5 h-4 w-4" />
              复制邮件正文
            </EnhancedCopyButton>
            <EnhancedCopyButton text={result.fullEmailText} variant="outline" size="sm">
              复制主题 + 正文
            </EnhancedCopyButton>
            <Link
              href="/tools/email-spam-checker"
              className="inline-flex h-8 items-center rounded-md border px-3 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-400 hover:text-emerald-700 dark:border-white/15 dark:text-slate-200"
            >
              去测送达率评分 →
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">发出前条款防坑核对（{result.checklist.length}）</CardTitle>
          <CardDescription>结合 Incoterms 2020 港口规则与收款条款自动提示</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5">
            {result.checklist.map((tip) => {
              const Icon = tip.level === 'warning' ? AlertTriangle : CheckCircle2
              const tone =
                tip.level === 'warning'
                  ? 'text-amber-600 dark:text-amber-300'
                  : 'text-emerald-600 dark:text-emerald-300'
              return (
                <li key={tip.id} className="flex items-start gap-2.5 rounded-md border p-3 text-xs leading-5">
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${tone}`} />
                  <span className="text-slate-700 dark:text-slate-300">{tip.text}</span>
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
