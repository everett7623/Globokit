// 名称: 首页精选资源
// 描述: 展示精选外贸业务资源卡片与合规使用边界（精密工作台风格）
// 路径: Globokit/components/home/home-resources.tsx
// 作者: everettlabs
// 更新时间: 2026-12-03

import Link from 'next/link'
import { ArrowRight, ExternalLink, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { FEATURED_PARTNER_RESOURCES, PARTNER_TYPE_META } from './home-data'

export function HomeResources() {
  return (
    <section id="resources" className="space-y-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-white/10 dark:bg-slate-900 dark:text-teal-300">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            外贸资源精选
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-950 dark:text-white">配合工具站使用的业务资源</h2>
          <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-400">
            首页只放高频入口，完整客户开发、代理、账号、主机建站、域名、AI 和验证资源统一收纳到资源页。
          </p>
        </div>
        <Link
          href="/resources"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-900 transition-colors hover:border-emerald-300 hover:text-emerald-700 dark:border-white/15 dark:bg-slate-900 dark:text-white dark:hover:border-teal-400/50"
        >
          查看全部资源
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {FEATURED_PARTNER_RESOURCES.map((resource) => {
          const meta = PARTNER_TYPE_META[resource.type]
          const Icon = meta.icon

          return (
            <a
              key={resource.id}
              href={resource.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
              className="workstation-card group flex flex-col justify-between p-5 hover:border-emerald-300 dark:hover:border-teal-400/50"
            >
              <div>
                <div className="mb-3.5 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200/80 bg-slate-50 dark:border-white/10 dark:bg-white/5">
                      <Icon className={cn('h-4.5 w-4.5', meta.tone)} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-teal-200">
                        {resource.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{resource.type}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {resource.badge && (
                      <Badge variant="outline" className="border-slate-200 bg-slate-50 text-[10px] font-medium text-slate-700 dark:border-white/15 dark:bg-white/5 dark:text-slate-200">
                        {resource.badge}
                      </Badge>
                    )}
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-emerald-700 dark:group-hover:text-teal-300" aria-hidden="true" />
                  </div>
                </div>

                <p className="line-clamp-2 text-xs leading-5 text-slate-600 dark:text-slate-400">
                  {resource.description}
                </p>
              </div>
            </a>
          )
        })}
      </div>

      <p className="rounded-md border border-amber-200/90 bg-amber-50/70 px-3.5 py-2.5 text-xs leading-5 text-amber-900 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100">
        资源仅用于合法公开信息调研、业务测试、订阅支付与团队管理，避免用于绕过平台规则、批量滥用或侵权采集。
      </p>
    </section>
  )
}
