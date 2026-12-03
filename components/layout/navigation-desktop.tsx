// 名称: 桌面导航
// 描述: 展示桌面端主导航、工具工作台、实操指南、速搜与外部入口（全项禁止折行并按断点分级）
// 路径: Globokit/components/layout/navigation-desktop.tsx
// 作者: everettlabs
// 更新时间: 2026-12-03

import Link from 'next/link'
import { BookOpenText, BriefcaseBusiness, ChevronDown, PackageCheck, Search } from 'lucide-react'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import type { ToolCategory, ToolMeta } from '@/lib/tools/registry'
import { cn } from '@/lib/utils'
import { NAV_EXTERNAL_LINKS, NAV_FEATURED_TOOLS } from './navigation-data'
import { DesktopToolsMenu } from './navigation-desktop-menu'

interface DesktopNavigationProps {
  pathname: string
  toolsDropdownOpen: boolean
  activeCategory: ToolCategory
  activeCategoryToolsLength: number
  query: string
  normalizedQuery: string
  filteredTools: ToolMeta[]
  onToolsDropdownOpenChange: (open: boolean) => void
  onActiveCategoryChange: (category: ToolCategory) => void
  onQueryChange: (query: string) => void
  onOpenCommand: () => void
  onClose: () => void
}

export function DesktopNavigation({
  pathname,
  toolsDropdownOpen,
  activeCategory,
  activeCategoryToolsLength,
  query,
  normalizedQuery,
  filteredTools,
  onToolsDropdownOpenChange,
  onActiveCategoryChange,
  onQueryChange,
  onOpenCommand,
  onClose,
}: DesktopNavigationProps) {
  const isToolPage = pathname.startsWith('/tools/')

  return (
    <nav className="ml-auto hidden items-center gap-1.5 lg:flex">
      <Link
        href="/"
        className={cn(
          'inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors hover:bg-slate-900/4 hover:text-emerald-700 dark:hover:bg-white/10 dark:hover:text-teal-200',
          pathname === '/' ? 'text-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-300'
        )}
      >
        首页
      </Link>

      <div
        className="relative shrink-0"
        onMouseEnter={() => onToolsDropdownOpenChange(true)}
        onMouseLeave={() => onToolsDropdownOpenChange(false)}
      >
        <button
          type="button"
          aria-expanded={toolsDropdownOpen}
          aria-controls="desktop-tools-menu"
          onClick={() => onToolsDropdownOpenChange(!toolsDropdownOpen)}
          className={cn(
            'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-semibold transition-colors hover:bg-slate-900/4 hover:text-emerald-700 dark:hover:bg-white/10 dark:hover:text-teal-200',
            isToolPage ? 'text-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-300'
          )}
        >
          <BriefcaseBusiness className="h-4 w-4 shrink-0" />
          工具工作台
          <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 transition-transform', toolsDropdownOpen && 'rotate-180')} />
        </button>

        <DesktopToolsMenu
          open={toolsDropdownOpen}
          pathname={pathname}
          activeCategory={activeCategory}
          activeCategoryToolsLength={activeCategoryToolsLength}
          query={query}
          normalizedQuery={normalizedQuery}
          filteredTools={filteredTools}
          onActiveCategoryChange={onActiveCategoryChange}
          onQueryChange={onQueryChange}
          onClose={onClose}
        />
      </div>

      <Link
        href="/guides"
        className={cn(
          'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors hover:bg-slate-900/4 hover:text-emerald-700 dark:hover:bg-white/10 dark:hover:text-teal-200',
          pathname.startsWith('/guides') ? 'text-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-300'
        )}
      >
        <BookOpenText className="h-4 w-4 shrink-0" />
        实操指南
      </Link>

      <Link
        href="/resources"
        className={cn(
          'inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium transition-colors hover:bg-slate-900/4 hover:text-emerald-700 dark:hover:bg-white/10 dark:hover:text-teal-200',
          pathname === '/resources' ? 'text-slate-950 dark:text-white' : 'text-slate-600 dark:text-slate-300'
        )}
      >
        <PackageCheck className="h-4 w-4 shrink-0" />
        业务资源
      </Link>

      <div className="mx-1.5 hidden h-4 w-px shrink-0 bg-slate-200 dark:bg-white/10 2xl:block" />

      {NAV_FEATURED_TOOLS.slice(0, 2).map((tool) => (
        <Link
          key={tool.id}
          href={tool.href}
          className={cn(
            'hidden h-9 shrink-0 items-center whitespace-nowrap rounded-md px-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-900/4 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-teal-200 2xl:inline-flex',
            pathname === tool.href && 'bg-emerald-50 text-emerald-700 dark:bg-teal-400/10 dark:text-teal-200'
          )}
        >
          {tool.shortTitle}
        </Link>
      ))}

      <div className="ml-2 flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onOpenCommand}
          aria-label="打开全局工具速搜（Ctrl+K）"
          className="inline-flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-md border border-slate-200/90 bg-slate-50/80 px-3 text-sm text-slate-600 transition-colors hover:border-emerald-300 hover:bg-white hover:text-emerald-700 dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-300 dark:hover:border-teal-400/50 dark:hover:text-teal-200"
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden xl:inline">速搜工具</span>
          <kbd className="whitespace-nowrap rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans text-[11px] leading-none text-slate-500 dark:border-white/15 dark:bg-white/5 dark:text-slate-400">
            Ctrl K
          </kbd>
        </button>
        {NAV_EXTERNAL_LINKS.map((link) => {
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200/90 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-400/50 dark:hover:text-teal-200"
            >
              <Icon className="h-4 w-4 shrink-0" />
              {link.label}
            </Link>
          )
        })}
        <ThemeToggle />
      </div>
    </nav>
  )
}
