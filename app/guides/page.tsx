// 名称: 外贸实操指南总索引页
// 描述: 按业务分类汇总全部决策型外贸实操指南，含 CollectionPage 与 BreadcrumbList JSON-LD
// 路径: Globokit/app/guides/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, BookOpenText, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { GUIDE_CATEGORIES, getGuidesByCategory, TRADE_GUIDES } from '@/lib/guides'
import { buildAbsoluteUrl, buildCollectionPageSchema } from '@/lib/seo-schema'
import { SITE_NAME } from '@/lib/site'

const pageTitle = `外贸实操指南 - 报价、装柜、空运、退税与信用证手册 | ${SITE_NAME}`
const pageDescription = `面向外贸业务员与跟单的 ${TRADE_GUIDES.length} 篇决策型实操指南，覆盖 FOB/CIF/DDP 报价公式、装柜 CBM、空运泡重、出口退税、信用证审单与单证催款，直连在线免费计算工具。`

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: '/guides' },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: buildAbsoluteUrl('/guides'),
    siteName: SITE_NAME,
    type: 'website',
    locale: 'zh_CN',
    images: [{ url: buildAbsoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: pageTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: [buildAbsoluteUrl('/opengraph-image')],
  },
}

export default function GuidesIndexPage() {
  const grouped = getGuidesByCategory()
  const structuredData = buildCollectionPageSchema({
    name: pageTitle,
    description: pageDescription,
    path: '/guides',
    breadcrumbs: [
      { name: '首页', path: '/' },
      { name: '外贸实操指南', path: '/guides' },
    ],
    itemUrls: TRADE_GUIDES.map((guide) => ({
      name: guide.title,
      path: `/guides/${guide.slug}`,
    })),
  })

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />

      <header className="space-y-4">
        <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-cyan-200">
          <BookOpenText className="h-3.5 w-3.5" aria-hidden="true" />
          决策型外贸实操指南
        </div>
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold text-slate-950 dark:text-white">外贸高频决策与公式手册</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            每篇指南围绕一个高频外贸业务决策展开，提供可直接套用的标准公式、场景对比表、避坑清单与对应在线计算器，帮你把公式核对与工具测算一次打通。
          </p>
        </div>
        <nav aria-label="按专题分类跳转" className="flex flex-wrap gap-2">
          {GUIDE_CATEGORIES.map((category) => (
            <a
              key={category}
              href={`#${encodeURIComponent(category)}`}
              className="rounded-md border border-slate-200 bg-white/85 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-700 dark:border-white/10 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-cyan-300/50 dark:hover:text-cyan-200"
            >
              {category} · {grouped[category].length}
            </a>
          ))}
        </nav>
      </header>

      <div className="space-y-8">
        {GUIDE_CATEGORIES.map((category) => (
          <section key={category} id={encodeURIComponent(category)} className="scroll-mt-24 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-slate-950 dark:text-white">{category}</h2>
              <Badge variant="outline" className="text-xs text-slate-500 dark:text-slate-400">
                {grouped[category].length} 篇指南
              </Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {grouped[category].map((guide) => (
                <Link
                  key={guide.slug}
                  href={`/guides/${guide.slug}`}
                  className="group flex flex-col justify-between rounded-lg border border-slate-200/80 bg-white/85 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-900/5 dark:border-white/10 dark:bg-slate-950/60 dark:hover:border-cyan-300/50"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        约 {guide.readingMinutes} 分钟阅读
                      </span>
                      <span>更新于 {guide.updatedAt}</span>
                    </div>
                    <h3 className="mt-2.5 text-lg font-semibold leading-snug text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-cyan-200">
                      {guide.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                      {guide.summary}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-white/10">
                    <span className="text-slate-500 dark:text-slate-400">
                      关联 {guide.toolSlugs.length} 款在线工具
                    </span>
                    <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-cyan-300">
                      阅读指南
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
