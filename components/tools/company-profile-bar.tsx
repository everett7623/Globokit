// 名称: 单证公司抬头记忆工具条
// 描述: 为发票、装箱单、唛头三件套提供统一的本地公司抬头保存、一键填入与清除入口（打印时自动隐藏）
// 路径: Globokit/components/tools/company-profile-bar.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { useState, useSyncExternalStore } from 'react'
import { Building2, Check, Download, Save, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  clearCompanyProfile,
  getCompanyProfileServerSnapshot,
  hasSavedCompanyProfile,
  readCompanyProfile,
  saveCompanyProfile,
  subscribeCompanyProfile,
  type CompanyProfile,
} from '@/lib/company-profile'

interface CompanyProfileBarProps {
  scopeLabel: string
  onApply: (profile: CompanyProfile) => void
  onCollect: () => Partial<CompanyProfile>
}

export function CompanyProfileBar({ scopeLabel, onApply, onCollect }: CompanyProfileBarProps) {
  const profile = useSyncExternalStore(
    subscribeCompanyProfile,
    readCompanyProfile,
    getCompanyProfileServerSnapshot
  )
  const [feedback, setFeedback] = useState<'saved' | 'applied' | null>(null)
  const hasSaved = hasSavedCompanyProfile(profile)

  const flash = (status: 'saved' | 'applied') => {
    setFeedback(status)
    window.setTimeout(() => setFeedback(null), 1800)
  }

  const handleSave = () => {
    saveCompanyProfile(onCollect())
    flash('saved')
  }

  const handleApply = () => {
    onApply(profile)
    flash('applied')
  }

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-lg border border-slate-200/80 bg-white/85 px-4 py-3 text-sm shadow-xs dark:border-white/10 dark:bg-slate-950/60 sm:flex-row sm:items-center sm:justify-between print:hidden">
      <div className="flex min-w-0 items-start gap-2.5">
        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-cyan-300" aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-medium text-slate-900 dark:text-white">
            公司抬头本地记忆
            {hasSaved && (
              <span className="ml-2 font-normal text-xs text-emerald-700 dark:text-cyan-300">
                已存：{profile.companyName || profile.defaultMarkPrefix || profile.defaultPortOfLoading}
              </span>
            )}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            仅保存于本机浏览器 localStorage（不上传服务器），可在发票、装箱单与唛头间一键复用{scopeLabel}。
          </p>
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {hasSaved && (
          <Button type="button" variant="outline" size="sm" onClick={handleApply}>
            {feedback === 'applied' ? <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600" /> : <Download className="mr-1.5 h-3.5 w-3.5" />}
            {feedback === 'applied' ? '已填入' : '填入常用抬头'}
          </Button>
        )}
        <Button type="button" variant="outline" size="sm" onClick={handleSave}>
          {feedback === 'saved' ? <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600" /> : <Save className="mr-1.5 h-3.5 w-3.5" />}
          {feedback === 'saved' ? '已保存至本地' : hasSaved ? '更新默认抬头' : '保存当前抬头'}
        </Button>
        {hasSaved && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearCompanyProfile}
            aria-label="清除本地保存的公司抬头"
            className="text-slate-500 hover:text-red-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  )
}
