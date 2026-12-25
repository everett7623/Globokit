// 名称: 外贸开发信垃圾词检测结果面板
// 描述: 展示送达率评分、指标摘要、命中高危词标签、结构化改进建议与外部深度检测联动
// 路径: Globokit/app/tools/email-spam-checker/spam-checker-result.tsx
// 作者: everettlabs
// 更新时间: 2026-12-25

'use client'

import Link from 'next/link'
import { AlertTriangle, CheckCircle2, Copy, ExternalLink, ShieldAlert } from 'lucide-react'
import { EnhancedCopyButton } from '@/components/tools/enhanced-copy-button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { SpamCheckResult } from '@/lib/tools/email-spam-checker'

interface SpamCheckerResultProps {
  result: SpamCheckResult
}

const LEVEL_STYLES = {
  safe: {
    ring: 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/30 dark:bg-emerald-500/10',
    scoreText: 'text-emerald-700 dark:text-emerald-300',
    icon: CheckCircle2,
  },
  caution: {
    ring: 'border-amber-200 bg-amber-50/70 dark:border-amber-500/30 dark:bg-amber-500/10',
    scoreText: 'text-amber-700 dark:text-amber-300',
    icon: AlertTriangle,
  },
  'high-risk': {
    ring: 'border-rose-200 bg-rose-50/70 dark:border-rose-500/30 dark:bg-rose-500/10',
    scoreText: 'text-rose-700 dark:text-rose-300',
    icon: ShieldAlert,
  },
} as const

export function SpamCheckerResult({ result }: SpamCheckerResultProps) {
  const style = LEVEL_STYLES[result.level]
  const StatusIcon = style.icon

  const statItems = [
    { label: '主题长度', value: `${result.metrics.subjectLength} 字符` },
    { label: '正文字数', value: `${result.metrics.bodyWords} 词` },
    { label: '大写占比', value: `${result.metrics.uppercaseRatio}%` },
    { label: '链接 / 短链', value: `${result.metrics.linkCount} / ${result.metrics.shortLinkCount}` },
  ]

  return (
    <div className="space-y-6">
      <Card className={style.ring}>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <StatusIcon className={`h-5 w-5 ${style.scoreText}`} />
              <div>
                <CardTitle className="text-lg">{result.label}</CardTitle>
                <CardDescription>满分 100 分，建议优化至 80 分以上再批量发送</CardDescription>
              </div>
            </div>
            <div className="flex items-baseline gap-1 font-mono">
              <span className={`text-4xl font-bold tabular-nums ${style.scoreText}`}>{result.score}</span>
              <span className="text-sm text-muted-foreground">/ 100</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statItems.map((item) => (
              <div key={item.label} className="rounded-md border bg-white/85 px-3 py-2 dark:bg-slate-950/60">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <EnhancedCopyButton text={result.summaryText} variant="outline" size="sm">
              <Copy className="mr-2 h-4 w-4" />
              复制体检报告
            </EnhancedCopyButton>
            <Link
              href="/resources#email-security"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-400 hover:text-emerald-700 dark:border-white/15 dark:text-slate-200"
            >
              进阶检测（MXToolbox / Mail-Tester）
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">命中高危触发词（{result.matches.length}）</CardTitle>
          <CardDescription>命中促销夸大、金融敏感、群发痕迹或可疑诱导词会直接拉高垃圾评分</CardDescription>
        </CardHeader>
        <CardContent>
          {result.matches.length === 0 ? (
            <p className="text-sm text-emerald-700 dark:text-emerald-300">未检测到常见英文垃圾邮件触发词。</p>
          ) : (
            <div className="space-y-2.5">
              {result.matches.map((item) => (
                <div key={item.phrase} className="rounded-md border bg-slate-50/80 p-3 dark:bg-slate-900/50">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="destructive" className="font-mono text-xs">{item.phrase}</Badge>
                    <Badge variant="outline" className="text-xs">{item.category}</Badge>
                    <span className="text-xs text-muted-foreground">出现 {item.count} 次 · -{item.penalty} 分</span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">改写建议：{item.suggestion}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">格式与结构检查（{result.issues.length}）</CardTitle>
          <CardDescription>覆盖主题规范、大写比例、感叹号密度、短链与篇幅</CardDescription>
        </CardHeader>
        <CardContent>
          {result.issues.length === 0 ? (
            <p className="text-sm text-emerald-700 dark:text-emerald-300">主题长度、大小写格式与链接密度均处于安全区间。</p>
          ) : (
            <ul className="space-y-2.5">
              {result.issues.map((issue) => (
                <li key={issue.id} className="rounded-md border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-slate-900 dark:text-white">{issue.dimension}</span>
                    <Badge variant={issue.severity === 'high' ? 'destructive' : 'secondary'} className="text-xs">
                      -{issue.penalty} 分
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{issue.message}</p>
                  <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-300">建议：{issue.suggestion}</p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
