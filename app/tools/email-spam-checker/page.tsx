// 名称: 外贸开发信垃圾词与送达率自检器页面
// 描述: 本地实时检测英文外贸开发信的主题与正文垃圾触发词、大写比例、链接密度并给出改写建议
// 路径: Globokit/app/tools/email-spam-checker/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-25

'use client'

import { useMemo, useState } from 'react'
import { RotateCcw, ShieldCheck, Sparkles } from 'lucide-react'
import { MobileFriendlyWrapper } from '@/components/tools/mobile-friendly-wrapper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EnhancedAlert } from '@/components/ui/enhanced-alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  analyzeColdEmail,
  SAMPLE_CLEAN_EMAIL,
  SAMPLE_RISKY_EMAIL,
  type SpamCheckInput,
  type SpamCheckResult,
} from '@/lib/tools/email-spam-checker'
import { SpamCheckerResult } from './spam-checker-result'

export default function EmailSpamCheckerPage() {
  const [form, setForm] = useState<SpamCheckInput>(SAMPLE_RISKY_EMAIL)

  const analysis = useMemo<{ result: SpamCheckResult | null; error: string }>(() => {
    try {
      return { result: analyzeColdEmail(form), error: '' }
    } catch (error) {
      return { result: null, error: error instanceof Error ? error.message : '无法完成检测，请检查输入' }
    }
  }, [form])

  return (
    <MobileFriendlyWrapper>
      <div className="mb-8">
        <h1 className="mb-2 text-3xl font-bold">外贸开发信垃圾词与送达率自检器</h1>
        <p className="text-muted-foreground">
          发开发信前在浏览器本地检测英文主题与正文的高危垃圾触发词、全大写比例、感叹号与短链接风险，不上传任何邮件内容。
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(360px,1.05fr)]">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  输入开发信草稿
                </CardTitle>
                <CardDescription>支持一键切换高危示例与规范示例对比评分变化</CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setForm(SAMPLE_RISKY_EMAIL)}>
                  高危示例
                </Button>
                <Button type="button" variant="outline" size="sm" onClick={() => setForm(SAMPLE_CLEAN_EMAIL)}>
                  <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                  规范示例
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setForm({ subject: '', body: '' })}>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  清空
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="spam-subject">邮件主题（Subject）</Label>
              <Input
                id="spam-subject"
                value={form.subject}
                onChange={(event) => setForm((current) => ({ ...current, subject: event.target.value }))}
                placeholder="例如：Custom CNC aluminum enclosures for Nordic Robotics"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="spam-body">邮件正文（Body）</Label>
              <Textarea
                id="spam-body"
                rows={13}
                value={form.body}
                onChange={(event) => setForm((current) => ({ ...current, body: event.target.value }))}
                placeholder="粘贴你的英文开发信正文，实时查看垃圾词命中与优化建议..."
                className="font-mono text-sm leading-6"
              />
            </div>

            {analysis.error && <EnhancedAlert type="warning" title="等待输入" message={analysis.error} />}
          </CardContent>
        </Card>

        <div>
          {analysis.result ? (
            <SpamCheckerResult result={analysis.result} />
          ) : (
            <div className="rounded-md border border-dashed p-8 text-center text-sm text-muted-foreground">
              请输入邮件主题或正文，右侧将实时给出送达率评分与改写建议。
            </div>
          )}
        </div>
      </div>
    </MobileFriendlyWrapper>
  )
}
