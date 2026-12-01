// 名称: 指南配套工具互链卡片
// 描述: 基于工具注册表动态渲染当前实操指南关联的站内免费工具入口
// 路径: Globokit/components/guides/guide-tool-cards.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import Link from 'next/link'
import { ArrowRight, Wrench } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { getToolBySlug, type ToolMeta } from '@/lib/tools/registry'

interface GuideToolCardsProps {
  toolSlugs: string[]
  heading?: string
}

export function GuideToolCards({ toolSlugs, heading = '配套在线计算与生成工具' }: GuideToolCardsProps) {
  const tools = toolSlugs
    .map((slug) => getToolBySlug(slug))
    .filter((tool): tool is ToolMeta => Boolean(tool))

  if (tools.length === 0) return null

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-950 dark:text-white">
          <Wrench className="h-5 w-5 text-emerald-600 dark:text-cyan-300" aria-hidden="true" />
          {heading}
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">纯前端本地运算 · 免费即用</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {tools.map((tool) => (
          <Link
            key={tool.slug}
            href={tool.href}
            className="group rounded-lg border border-slate-200/80 bg-white/90 p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-900/5 dark:border-white/10 dark:bg-slate-950/60 dark:hover:border-cyan-300/50"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-cyan-200">
                {tool.title}
              </p>
              <Badge variant="outline" className="shrink-0 text-[11px]">
                {tool.category}
              </Badge>
            </div>
            <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
              {tool.description}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-cyan-300">
              立即打开工具
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  )
}
