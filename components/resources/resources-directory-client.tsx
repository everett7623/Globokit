// 名称: 外贸业务资源筛选与展示组件
// 描述: 支持关键词即时筛选、左侧吸顶分类导航，并在外链点击时上报轻量 GA4 resource_click 事件
// 路径: Globokit/components/resources/resources-directory-client.tsx
// 作者: everettlabs
// 更新时间: 2026-11-30

'use client'

import { useMemo, useState } from 'react'
import { ExternalLink, Search, X } from 'lucide-react'
import { RESOURCE_TYPE_META, VISIBLE_RESOURCE_GROUPS } from '@/app/resources/resource-page-data'
import { Badge } from '@/components/ui/badge'
import { trackEvent } from '@/lib/analytics'
import { PARTNER_RESOURCES, type PartnerResource } from '@/lib/partner-resources'
import { cn } from '@/lib/utils'

function matchesResource(resource: PartnerResource, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true
  const haystack = [
    resource.name,
    resource.type,
    resource.description,
    resource.badge ?? '',
    ...resource.bestFor,
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(normalizedQuery)
}

export function ResourcesDirectoryClient() {
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLowerCase()

  const filteredGroups = useMemo(
    () =>
      VISIBLE_RESOURCE_GROUPS.map((group) => ({
        ...group,
        resources: group.resources.filter((item) => matchesResource(item, normalizedQuery)),
      })).filter((group) => group.resources.length > 0),
    [normalizedQuery]
  )

  const matchedCount = useMemo(
    () => filteredGroups.reduce((sum, group) => sum + group.resources.length, 0),
    [filteredGroups]
  )

  return (
    <section className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="space-y-4 rounded-lg border border-white/70 bg-white/85 p-4 shadow-lg shadow-slate-900/4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/70">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`筛选 ${PARTNER_RESOURCES.length} 个资源...`}
              aria-label="筛选外贸业务资源"
              className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清空资源筛选词"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">资源分类</p>
            <div className="space-y-1">
              {VISIBLE_RESOURCE_GROUPS.map((group) => {
                const meta = RESOURCE_TYPE_META[group.type]
                const Icon = meta.icon
                return (
                  <a
                    key={group.type}
                    href={`#${meta.slug}`}
                    className="flex items-center justify-between gap-3 rounded-md px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-cyan-300/10 dark:hover:text-cyan-200"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon className={cn('h-4 w-4 shrink-0', meta.tone)} />
                      <span className="truncate">{group.type}</span>
                    </span>
                    <span className="text-xs text-slate-400">{group.resources.length}</span>
                  </a>
                )
              })}
            </div>
          </div>
        </div>
      </aside>

      <div className="space-y-8">
        {normalizedQuery && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            关键词「{query.trim()}」共匹配{' '}
            <span className="font-semibold text-slate-900 dark:text-white">{matchedCount}</span> 个业务资源
          </p>
        )}

        {filteredGroups.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-white/80 p-8 text-center dark:border-white/15 dark:bg-slate-950/50">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              没有找到与「{query.trim()}」相关的业务资源
            </p>
            <button
              type="button"
              onClick={() => setQuery('')}
              className="mt-3 inline-flex h-9 items-center rounded-md border border-slate-300 px-3 text-xs font-semibold text-slate-700 hover:border-emerald-400 hover:text-emerald-700 dark:border-white/15 dark:text-slate-200"
            >
              重置筛选
            </button>
          </div>
        ) : (
          filteredGroups.map((group) => {
            const meta = RESOURCE_TYPE_META[group.type]
            const Icon = meta.icon
            return (
              <section key={group.type} id={meta.slug} className="scroll-mt-28 space-y-3">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-md ring-1 ring-slate-200/80 dark:ring-white/10', meta.bg)}>
                      <Icon className={cn('h-5 w-5', meta.tone)} />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-2xl font-semibold tracking-normal text-slate-950 dark:text-white">{group.type}</h2>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{meta.note}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="w-fit border-slate-200 bg-white/80 text-slate-600 dark:border-white/10 dark:bg-white/4 dark:text-slate-300">
                    {group.resources.length} 个入口
                  </Badge>
                </div>

                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {group.resources.map((resource) => (
                    <a
                      key={resource.id}
                      href={resource.href}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      onClick={() =>
                        trackEvent('resource_click', {
                          resource_id: resource.id,
                          resource_type: resource.type,
                        })
                      }
                      className="group flex min-h-[160px] flex-col rounded-lg border border-slate-200/80 bg-white/85 p-4 shadow-xs shadow-slate-900/3 transition-all hover:-translate-y-0.5 hover:border-cyan-300 hover:shadow-md hover:shadow-cyan-900/5 dark:border-white/10 dark:bg-white/4 dark:hover:border-cyan-300/50"
                    >
                      <div className="mb-4 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-base font-semibold text-slate-950 group-hover:text-cyan-700 dark:text-white dark:group-hover:text-cyan-200">
                            {resource.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{resource.type}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {resource.badge && (
                            <Badge className="border-0 bg-slate-950 text-white dark:bg-white dark:text-slate-950">
                              {resource.badge}
                            </Badge>
                          )}
                          <ExternalLink className="h-4 w-4 text-slate-400 transition-colors group-hover:text-cyan-600 dark:group-hover:text-cyan-200" />
                        </div>
                      </div>
                      <p className="line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        {resource.description}
                      </p>
                      <div className="mt-auto flex flex-wrap gap-2 pt-5">
                        {resource.bestFor.map((item) => (
                          <span
                            key={item}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/4 dark:text-slate-300"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </a>
                  ))}
                </div>
              </section>
            )
          })
        )}
      </div>
    </section>
  )
}
