// 名称: 英文版外贸工具索引首页
// 描述: 展示 Top 10 高搜索外贸工具的英文目录，含 hreflang 双向互指与 CollectionPage JSON-LD
// 路径: Globokit/app/en/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Globe2, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { EN_TOP_TOOLS } from '@/lib/i18n/en-tools'
import { buildAbsoluteUrl, serializeJsonLd } from '@/lib/seo-schema'
import { SITE_NAME, SITE_URL } from '@/lib/site'

const pageTitle = `Free International Trade Calculators & Export Docs | ${SITE_NAME}`
const pageDescription = '15 free browser-local international trade tools: FOB/CIF/DDP quote calculator & email generator, 20GP/40HQ container load CBM calculator, air chargeable weight, cargo insurance, L/C discounting, cold email spam checker, 171-country trade holiday calendar, and A4 invoice/packing list generators.'

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: buildAbsoluteUrl('/en'),
    languages: {
      'zh-CN': buildAbsoluteUrl('/'),
      en: buildAbsoluteUrl('/en'),
      'x-default': buildAbsoluteUrl('/'),
    },
  },
  openGraph: {
    title: pageTitle,
    description: pageDescription,
    url: buildAbsoluteUrl('/en'),
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
    images: [{ url: buildAbsoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: pageTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: pageDescription,
    images: [buildAbsoluteUrl('/opengraph-image')],
  },
}

export default function EnglishHomePage() {
  const structuredData = serializeJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: pageTitle,
        description: pageDescription,
        url: buildAbsoluteUrl('/en'),
        inLanguage: 'en',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: EN_TOP_TOOLS.length,
          itemListElement: EN_TOP_TOOLS.map((tool, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: tool.title,
            url: buildAbsoluteUrl(`/en/tools/${tool.slug}`),
          })),
        },
      },
    ],
  })

  return (
    <div className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />

      <header className="space-y-4 rounded-lg border border-slate-200/80 bg-white/85 p-6 shadow-xs dark:border-white/10 dark:bg-slate-950/60">
        <div className="inline-flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-cyan-300/20 dark:bg-cyan-300/10 dark:text-cyan-200">
          <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
          Global Trade Desk · English Edition
        </div>
        <h1 className="text-3xl font-bold text-slate-950 dark:text-white">
          Free Online International Trade Calculators & Document Generators
        </h1>
        <p className="max-w-3xl text-sm leading-7 text-slate-600 dark:text-slate-300">
          Built for exporters, importers, freight forwarders, and sourcing teams. All calculations and document previews run 100% locally in your browser with zero sign-up and zero data upload.
        </p>
        <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-cyan-300" aria-hidden="true" />
          Privacy-first · No login · Open-source (GPL-3.0)
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-2">
        {EN_TOP_TOOLS.map((tool) => (
          <Link
            key={tool.slug}
            href={`/en/tools/${tool.slug}`}
            className="group flex flex-col justify-between rounded-lg border border-slate-200/80 bg-white/85 p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-900/5 dark:border-white/10 dark:bg-slate-950/60 dark:hover:border-cyan-300/50"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="text-[11px]">{tool.category}</Badge>
                {tool.hasEnCalculator && (
                  <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-cyan-300/10 dark:text-cyan-200">
                    Interactive EN
                  </span>
                )}
              </div>
              <h2 className="mt-2.5 text-base font-semibold text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-cyan-200">
                {tool.title}
              </h2>
              <p className="mt-1.5 text-xs leading-6 text-slate-600 dark:text-slate-400">
                {tool.description}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-cyan-300">
              Open Tool
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </section>
    </div>
  )
}
