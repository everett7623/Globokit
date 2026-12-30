// 名称: 英文版单工具静态专题与交互页
// 描述: 静态预渲染 Top 10 外贸工具英文页，内置 5 大高频计算器英文交互工作台，注入 WebApplication/FAQPage 与双向 hreflang
// 路径: Globokit/app/en/tools/[slug]/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, Calculator, CheckCircle2, ChevronRight, Home, Languages } from 'lucide-react'
import { EnEmailSpamChecker, EnQuoteEmailGenerator } from '@/components/en/en-communication-tools'
import { EnLcDiscountCalculator, EnQuoteCalculator } from '@/components/en/en-finance-calculators'
import { EnAirFreightCalculator, EnCargoInsuranceCalculator, EnContainerCalculator } from '@/components/en/en-logistics-calculators'
import { Badge } from '@/components/ui/badge'
import { EN_TOP_TOOLS, getAllEnToolSlugs, getEnToolBySlug } from '@/lib/i18n/en-tools'
import { buildAbsoluteUrl, buildBreadcrumbSchema, serializeJsonLd } from '@/lib/seo-schema'
import { SITE_NAME, SITE_URL } from '@/lib/site'

export const dynamicParams = false

export function generateStaticParams() {
  return getAllEnToolSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const tool = getEnToolBySlug(slug)
  if (!tool) return {}

  const enPath = `/en/tools/${tool.slug}`
  const zhPath = `/tools/${tool.slug}`
  const ogImageUrl = buildAbsoluteUrl(`/og/tool-${tool.slug}.png`)

  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    keywords: tool.keywords,
    alternates: {
      canonical: buildAbsoluteUrl(enPath),
      languages: {
        'zh-CN': buildAbsoluteUrl(zhPath),
        en: buildAbsoluteUrl(enPath),
        'x-default': buildAbsoluteUrl(zhPath),
      },
    },
    openGraph: {
      title: tool.seoTitle,
      description: tool.seoDescription,
      url: buildAbsoluteUrl(enPath),
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_US',
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: tool.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: tool.seoTitle,
      description: tool.seoDescription,
      images: [ogImageUrl],
    },
  }
}

function renderInteractiveTool(slug: string) {
  switch (slug) {
    case 'container-load-calculator':
      return <EnContainerCalculator />
    case 'air-freight-calculator':
      return <EnAirFreightCalculator />
    case 'cargo-insurance-calculator':
      return <EnCargoInsuranceCalculator />
    case 'quote-calculator':
      return <EnQuoteCalculator />
    case 'lc-discount-calculator':
      return <EnLcDiscountCalculator />
    case 'email-spam-checker':
      return <EnEmailSpamChecker />
    case 'quote-email-generator':
      return <EnQuoteEmailGenerator />
    default:
      return null
  }
}

export default async function EnglishToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const tool = getEnToolBySlug(slug)
  if (!tool) notFound()

  const enPath = `/en/tools/${tool.slug}`
  const zhPath = `/tools/${tool.slug}`
  const interactiveWidget = renderInteractiveTool(tool.slug)
  const otherTools = EN_TOP_TOOLS.filter((item) => item.slug !== tool.slug).slice(0, 4)

  const structuredData = serializeJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        name: tool.title,
        description: tool.seoDescription,
        url: buildAbsoluteUrl(enPath),
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Any',
        inLanguage: 'en',
        keywords: tool.keywords.join(', '),
        featureList: tool.highlights,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'FAQPage',
        mainEntity: tool.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      buildBreadcrumbSchema([
        { name: 'English Home', path: '/en' },
        { name: tool.shortTitle, path: enPath },
      ]),
    ],
  })

  return (
    <article className="space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />

      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <li><Link href="/en" className="inline-flex items-center gap-1 hover:text-emerald-700 dark:hover:text-cyan-200"><Home className="h-3.5 w-3.5" />English Tools</Link></li>
          <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5 text-slate-400" /></li>
          <li aria-current="page" className="font-medium text-slate-800 dark:text-slate-200">{tool.shortTitle}</li>
        </ol>
      </nav>

      <header className="space-y-4 rounded-lg border border-slate-200/80 bg-white/85 p-6 shadow-xs dark:border-white/10 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Badge variant="outline">{tool.category}</Badge>
          <Link href={zhPath} className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-emerald-300 hover:text-emerald-700 dark:border-white/15 dark:text-slate-200">
            <Languages className="h-3.5 w-3.5" />
            Full Chinese Workbench (完整中文版)
          </Link>
        </div>
        <h1 className="text-2xl font-bold text-slate-950 dark:text-white sm:text-3xl">{tool.title}</h1>
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{tool.description}</p>
        <ul className="grid gap-2 pt-1 sm:grid-cols-3">
          {tool.highlights.map((item) => (
            <li key={item} className="flex items-start gap-2 rounded-md bg-slate-50/90 px-3 py-2 text-xs text-slate-700 dark:bg-white/5 dark:text-slate-200">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-cyan-300" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </header>

      {interactiveWidget ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Interactive Calculator</h2>
          {interactiveWidget}
        </section>
      ) : (
        <section className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 p-5 dark:border-cyan-300/20 dark:bg-cyan-300/10">
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">Launch Full Browser-Local Workspace</h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-700 dark:text-slate-300">
            This generator outputs English trade documents (A4 PDF / CSV / plain text) directly in your browser. Launch the full workbench to customize fields, paste Excel rows, or save your company header locally.
          </p>
          <Link href={zhPath} className="mt-4 inline-flex h-10 items-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-950">
            Open Full Generator Workspace
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      )}

      {tool.formula && (
        <section className="rounded-lg border border-slate-200/80 bg-white/85 p-5 dark:border-white/10 dark:bg-slate-950/60">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-cyan-300">
            <Calculator className="h-4 w-4" aria-hidden="true" />
            Core Formula
          </h2>
          <p className="mt-2 font-mono text-sm font-semibold text-slate-950 dark:text-white">{tool.formula}</p>
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-slate-950 dark:text-white">Frequently Asked Questions</h2>
        <div className="space-y-2.5">
          {tool.faqs.map((faq) => (
            <div key={faq.question} className="rounded-lg border border-slate-200/80 bg-white/85 p-4 dark:border-white/10 dark:bg-white/4">
              <h3 className="text-sm font-semibold text-slate-950 dark:text-white">{faq.question}</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 border-t border-slate-200/80 pt-6 dark:border-white/10">
        <h2 className="text-base font-semibold text-slate-950 dark:text-white">More Free Trade Tools</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {otherTools.map((item) => (
            <Link key={item.slug} href={`/en/tools/${item.slug}`} className="group rounded-lg border border-slate-200/80 bg-white/85 p-3.5 transition-colors hover:border-emerald-300 dark:border-white/10 dark:bg-white/4 dark:hover:border-cyan-300/50">
              <p className="text-sm font-semibold text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-cyan-200">{item.shortTitle}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{item.category}</p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  )
}
