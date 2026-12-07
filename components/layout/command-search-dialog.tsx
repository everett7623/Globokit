// 名称: 全局快捷键工具速搜弹窗
// 描述: 支持 Ctrl+K / ⌘K 唤起、键盘导航与统一检索 53 工具、6 篇实操指南及 171 国外贸档案
// 路径: Globokit/components/layout/command-search-dialog.tsx
// 作者: everettlabs
// 更新时间: 2026-12-07

'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Clock, CornerDownLeft, Search, Trash2, X } from 'lucide-react'
import { extractToolSlugFromPathname, trackEvent } from '@/lib/analytics'
import { getAllCountries, getCountryFlag } from '@/lib/country-guide'
import { TRADE_GUIDES } from '@/lib/guides'
import {
  clearRecentToolSlugs,
  getRecentToolsServerSnapshot,
  readRecentToolSlugs,
  recordRecentToolSlug,
  subscribeRecentTools,
} from '@/lib/recent-tools'
import { getToolBySlug, TOOL_REGISTRY, type ToolMeta } from '@/lib/tools/registry'
import { cn } from '@/lib/utils'

const RECOMMENDED_SLUGS = [
  'quote-calculator',
  'container-load-calculator',
  'invoice-generator',
  'packing-list-generator',
  'global-country-info',
  'holiday-query',
]

const ALL_COUNTRIES = getAllCountries()

interface CommandSearchItem {
  id: string
  title: string
  subtitle: string
  href: string
  kindLabel: '工具' | '指南' | '国家'
}

interface CommandSearchDialogProps {
  open: boolean
  pathname: string
  onOpenChange: (open: boolean) => void
}

function toToolItem(tool: ToolMeta): CommandSearchItem {
  return {
    id: `tool:${tool.id}`,
    title: tool.title,
    subtitle: `${tool.category} · ${tool.description}`,
    href: tool.href,
    kindLabel: '工具',
  }
}

function matchTool(tool: ToolMeta, normalizedQuery: string): boolean {
  return [tool.title, tool.shortTitle, tool.category, tool.description, ...(tool.keywords ?? []), ...(tool.useCases ?? [])]
    .join(' ')
    .toLowerCase()
    .includes(normalizedQuery)
}

export function CommandSearchDialog({ open, pathname, onOpenChange }: CommandSearchDialogProps) {
  useEffect(() => {
    const segments = pathname.split('/').filter(Boolean)
    if (segments[0] === 'tools' && segments[1]) {
      recordRecentToolSlug(segments[1])
    }
  }, [pathname])

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onOpenChange(!open)
      } else if (event.key === 'Escape' && open) {
        onOpenChange(false)
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [open, onOpenChange])

  if (!open) return null
  return <CommandSearchModal onClose={() => onOpenChange(false)} />
}

function CommandSearchModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const recentSlugs = useSyncExternalStore(subscribeRecentTools, readRecentToolSlugs, getRecentToolsServerSnapshot)

  const normalizedQuery = query.trim().toLowerCase()
  const recentItems = useMemo(
    () => recentSlugs.map((slug) => getToolBySlug(slug)).filter((item): item is ToolMeta => Boolean(item)).map(toToolItem),
    [recentSlugs]
  )
  const recommendedItems = useMemo(
    () => RECOMMENDED_SLUGS.map((slug) => getToolBySlug(slug)).filter((item): item is ToolMeta => Boolean(item)).map(toToolItem),
    []
  )

  const items = useMemo<CommandSearchItem[]>(() => {
    if (!normalizedQuery) return recentItems.length > 0 ? recentItems : recommendedItems

    const matchedTools = TOOL_REGISTRY.filter((tool) => matchTool(tool, normalizedQuery)).slice(0, 6).map(toToolItem)
    const matchedGuides: CommandSearchItem[] = TRADE_GUIDES.filter((guide) =>
      [guide.title, guide.shortTitle, guide.category, guide.summary, ...guide.keywords].join(' ').toLowerCase().includes(normalizedQuery)
    )
      .slice(0, 3)
      .map((guide) => ({
        id: `guide:${guide.slug}`,
        title: guide.shortTitle,
        subtitle: `实操指南 · ${guide.summary}`,
        href: `/guides/${guide.slug}`,
        kindLabel: '指南',
      }))
    const matchedCountries: CommandSearchItem[] = ALL_COUNTRIES.filter((country) =>
      [country.name_cn, country.name_en, country.iso2, country.currency_code, country.dial_code].join(' ').toLowerCase().includes(normalizedQuery)
    )
      .slice(0, 3)
      .map((country) => ({
        id: `country:${country.iso2}`,
        title: `${getCountryFlag(country.iso2)} ${country.name_cn}（${country.name_en}）`,
        subtitle: `国家档案 · ${country.currency_code} · ${country.dial_code} · ${country.voltage}`,
        href: `/country/${country.iso2.toLowerCase()}`,
        kindLabel: '国家',
      }))

    return [...matchedTools, ...matchedGuides, ...matchedCountries]
  }, [normalizedQuery, recentItems, recommendedItems])

  const safeActiveIndex = items.length > 0 ? Math.min(activeIndex, items.length - 1) : 0
  const navigateTo = (href: string) => {
    trackEvent('command_search_open', {
      tool_slug: extractToolSlugFromPathname(href),
      has_query: Boolean(normalizedQuery),
    })
    onClose()
    router.push(href)
  }

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' && items.length > 0) {
      event.preventDefault()
      setActiveIndex((current) => (current + 1) % items.length)
    } else if (event.key === 'ArrowUp' && items.length > 0) {
      event.preventDefault()
      setActiveIndex((current) => (current - 1 + items.length) % items.length)
    } else if (event.key === 'Enter' && items[safeActiveIndex]) {
      event.preventDefault()
      navigateTo(items[safeActiveIndex].href)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全局工具与指南速搜"
      className="fixed inset-0 z-[60] flex items-start justify-center bg-slate-950/50 px-4 pt-20 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-white/15 dark:bg-slate-950"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/10">
          <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setActiveIndex(0) }}
            onKeyDown={handleInputKeyDown}
            placeholder="搜索工具、实操指南或国家（如：报价、40HQ、退税、美国、DE）"
            aria-label="输入关键词搜索全站工具、指南与国家档案"
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-hidden placeholder:text-slate-400 dark:text-slate-100"
          />
          <button type="button" onClick={onClose} aria-label="关闭速搜弹窗" className="rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[400px] overflow-y-auto p-2">
          <div className="flex items-center justify-between px-2.5 py-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5 font-medium">
              {!normalizedQuery && recentItems.length > 0 && <Clock className="h-3.5 w-3.5" aria-hidden="true" />}
              {normalizedQuery ? `全站匹配（${items.length}）` : recentItems.length > 0 ? '最近使用' : '高频推荐'}
            </span>
            {!normalizedQuery && recentItems.length > 0 && (
              <button type="button" onClick={clearRecentToolSlugs} className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200">
                <Trash2 className="h-3 w-3" aria-hidden="true" />清空记录
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              未找到与「{query}」匹配的内容，试试输入“报价”、“装柜”、“信用证”或“德国”。
            </div>
          ) : (
            <ul role="listbox" className="space-y-0.5">
              {items.map((item, index) => {
                const active = index === safeActiveIndex
                return (
                  <li key={item.id} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => navigateTo(item.href)}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left transition-colors',
                        active ? 'bg-emerald-50 text-emerald-900 dark:bg-teal-400/15 dark:text-teal-100' : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-white/5'
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="rounded border border-slate-200/80 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                            {item.kindLabel}
                          </span>
                          <p className="truncate text-sm font-medium">{item.title}</p>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{item.subtitle}</p>
                      </div>
                      <CornerDownLeft className={cn('h-3.5 w-3.5 shrink-0', active ? 'opacity-80' : 'opacity-0')} aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs text-slate-500 dark:border-white/10 dark:bg-white/3 dark:text-slate-400">
          <span>↑↓ 选择 · Enter 打开 · Esc 关闭</span>
          <button
            type="button"
            onClick={() => navigateTo(normalizedQuery ? `/tools?q=${encodeURIComponent(query.trim())}` : '/tools')}
            className="inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline dark:text-teal-300"
          >
            {normalizedQuery ? '在目录页查看全部' : '浏览全部工具'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
