// 名称: 英文版专区布局
// 描述: 为 /en 与 /en/tools/* 提供英文 lang 属性语义边界与中英文快速切换栏
// 路径: Globokit/app/en/layout.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import Link from 'next/link'
import { Globe2, Languages } from 'lucide-react'
import { SITE_NAME } from '@/lib/site'

export default function EnglishSectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="en" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200/80 bg-white/85 px-4 py-2.5 text-xs shadow-xs dark:border-white/10 dark:bg-slate-950/60">
        <div className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-200">
          <Globe2 className="h-4 w-4 text-emerald-600 dark:text-cyan-300" aria-hidden="true" />
          <Link href="/en" className="hover:text-emerald-700 dark:hover:text-cyan-200">
            {SITE_NAME} Global Trade Tools (English)
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/en" className="text-slate-600 hover:text-emerald-700 dark:text-slate-300 dark:hover:text-cyan-200">
            Top 10 Tools
          </Link>
          <span className="text-slate-300 dark:text-white/20">|</span>
          <Link href="/" className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline dark:text-cyan-300">
            <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            切换中文全站（53 工具）
          </Link>
        </div>
      </div>
      {children}
    </div>
  )
}
