// 名称: 首页主视觉
// 描述: 精密外贸工作台首屏，展示核心价值、快捷操作入口、站点统计与高频工具面板
// 路径: Globokit/components/home/home-hero.tsx
// 作者: everettlabs
// 更新时间: 2026-12-03

import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, BookOpenText, Container } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { HERO_TOOLS, HOME_STATS } from './home-data'

export function HomeHero() {
  return (
    <section className="relative overflow-hidden rounded-lg border border-slate-200/90 bg-white text-slate-950 shadow-xs dark:border-white/10 dark:bg-slate-900 dark:text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-25">
        <Image
          src="/hero-trade-day.png"
          alt=""
          fill
          priority
          sizes="(max-width: 1440px) 100vw, 1440px"
          className="object-cover object-center dark:hidden"
        />
        <Image
          src="/hero-trade-night.png"
          alt=""
          fill
          priority
          sizes="(max-width: 1440px) 100vw, 1440px"
          className="hidden object-cover object-center dark:block"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/90 to-white/70 dark:from-slate-950 dark:via-slate-950/90 dark:to-slate-950/70" />

      <div className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:p-10">
        <div className="flex flex-col justify-between">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800 dark:border-white/10 dark:bg-white/5 dark:text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-teal-400" aria-hidden="true" />
              Global Trade Control Desk
            </div>

            <h1 className="max-w-3xl text-3xl font-bold leading-[1.15] tracking-tight text-slate-950 sm:text-5xl dark:text-white">
              外贸团队的高效工作台
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
              把报价核算、整柜装柜、单证生成、171 国档案与实操指南收拢到同一个纯前端本地工作台，免注册、无上传、开箱即算。
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/tools/quote-calculator"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-emerald-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300"
              >
                开始报价核算
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/tools/container-load-calculator"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50 dark:border-white/15 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-white/30"
              >
                <Container className="h-4 w-4" aria-hidden="true" />
                测算装柜
              </Link>
              <Link
                href="/guides"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-slate-200 bg-slate-50/90 px-4 text-sm font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-teal-400/40"
              >
                <BookOpenText className="h-4 w-4" aria-hidden="true" />
                实操指南
              </Link>
            </div>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-3 border-t border-slate-200/80 pt-6 md:grid-cols-4 dark:border-white/10">
            {HOME_STATS.map((stat) => {
              const Icon = stat.icon
              return (
                <div key={stat.label} className="rounded-md border border-slate-200/80 bg-white/95 p-3.5 dark:border-white/10 dark:bg-slate-950/70">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</span>
                    <Icon className="h-3.5 w-3.5 text-emerald-700 dark:text-teal-300" aria-hidden="true" />
                  </div>
                  <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums text-slate-950 dark:text-white">{stat.value}</p>
                </div>
              )
            })}
          </div>
        </div>

        <div className="workstation-card p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
            <div>
              <p className="text-sm font-semibold text-slate-950 dark:text-white">高频业务入口</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">报价、装柜、空运与国家资料直达</p>
            </div>
            <Badge variant="outline" className="border-emerald-200 bg-emerald-50 text-[11px] font-medium text-emerald-800 dark:border-teal-400/30 dark:bg-teal-400/10 dark:text-teal-200">
              Local-First
            </Badge>
          </div>

          <div className="space-y-2.5">
            {HERO_TOOLS.map((tool) => {
              const Icon = tool.icon
              return (
                <Link
                  key={tool.id}
                  href={tool.href}
                  className="group flex items-start justify-between gap-3 rounded-md border border-slate-200/80 bg-slate-50/50 p-3.5 transition-colors hover:border-emerald-300 hover:bg-emerald-50/40 dark:border-white/10 dark:bg-slate-950/50 dark:hover:border-teal-400/40 dark:hover:bg-teal-400/5"
                >
                  <div className="flex min-w-0 gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200/80 bg-white text-emerald-700 dark:border-white/10 dark:bg-slate-900 dark:text-teal-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-teal-200">{tool.shortTitle}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-slate-500 dark:text-slate-400">{tool.description}</p>
                    </div>
                  </div>
                  <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:group-hover:text-teal-300" aria-hidden="true" />
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
