// 名称: 外贸实操指南静态详情页
// 描述: 静态预渲染单篇决策型外贸实操指南，注入 Article + FAQPage + BreadcrumbList JSON-LD 与工具卡片互链
// 路径: Globokit/app/guides/[slug]/page.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowRight, CalendarClock, ChevronRight, Clock, Home } from 'lucide-react'
import { GuideContent } from '@/components/guides/guide-content'
import { GuideToolCards } from '@/components/guides/guide-tool-cards'
import { Badge } from '@/components/ui/badge'
import { getAllGuideSlugs, getGuideBySlug, getRelatedGuides } from '@/lib/guides'
import { buildAbsoluteUrl, buildBreadcrumbSchema, serializeJsonLd } from '@/lib/seo-schema'
import { SITE_NAME, SITE_URL } from '@/lib/site'

export const dynamicParams = false

export function generateStaticParams() {
  return getAllGuideSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuideBySlug(slug)
  if (!guide) return {}

  const path = `/guides/${guide.slug}`
  const ogImageUrl = buildAbsoluteUrl(`/api/og?guide=${encodeURIComponent(guide.slug)}`)

  return {
    title: guide.seoTitle,
    description: guide.seoDescription,
    keywords: guide.keywords,
    alternates: { canonical: path },
    openGraph: {
      title: guide.seoTitle,
      description: guide.seoDescription,
      url: buildAbsoluteUrl(path),
      siteName: SITE_NAME,
      type: 'article',
      locale: 'zh_CN',
      publishedTime: guide.updatedAt,
      modifiedTime: guide.updatedAt,
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: guide.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: guide.seoTitle,
      description: guide.seoDescription,
      images: [ogImageUrl],
    },
  }
}

export default async function GuideDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const guide = getGuideBySlug(slug)
  if (!guide) notFound()

  const path = `/guides/${guide.slug}`
  const ogImageUrl = buildAbsoluteUrl(`/api/og?guide=${encodeURIComponent(guide.slug)}`)
  const relatedGuides = getRelatedGuides(guide.slug, 3)

  const structuredData = serializeJsonLd({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        headline: guide.title,
        description: guide.seoDescription,
        url: buildAbsoluteUrl(path),
        image: ogImageUrl,
        inLanguage: 'zh-CN',
        datePublished: guide.updatedAt,
        dateModified: guide.updatedAt,
        keywords: guide.keywords.join(', '),
        author: { '@id': `${SITE_URL}/#organization` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: { '@type': 'WebPage', '@id': buildAbsoluteUrl(path) },
      },
      {
        '@type': 'FAQPage',
        mainEntity: guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
      buildBreadcrumbSchema([
        { name: '首页', path: '/' },
        { name: '外贸实操指南', path: '/guides' },
        { name: guide.shortTitle, path },
      ]),
    ],
  })

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />

      <nav aria-label="面包屑导航">
        <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <li>
            <Link href="/" className="inline-flex items-center gap-1 hover:text-emerald-700 dark:hover:text-cyan-200">
              <Home className="h-3.5 w-3.5" />首页
            </Link>
          </li>
          <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5 text-slate-400" /></li>
          <li>
            <Link href="/guides" className="hover:text-emerald-700 dark:hover:text-cyan-200">外贸实操指南</Link>
          </li>
          <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5 text-slate-400" /></li>
          <li aria-current="page" className="font-medium text-slate-800 dark:text-slate-200">{guide.shortTitle}</li>
        </ol>
      </nav>

      <header className="space-y-4 rounded-lg border border-slate-200/80 bg-white/85 p-6 shadow-xs dark:border-white/10 dark:bg-slate-950/60">
        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
          <Badge variant="outline">{guide.category}</Badge>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />约 {guide.readingMinutes} 分钟
          </span>
          <span className="inline-flex items-center gap-1">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />更新于 {guide.updatedAt}
          </span>
        </div>
        <h1 className="text-2xl font-bold leading-snug text-slate-950 dark:text-white sm:text-3xl">
          {guide.title}
        </h1>
        <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">{guide.summary}</p>
        <nav aria-label="本文目录" className="flex flex-wrap gap-2 pt-1">
          {guide.sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:text-emerald-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:border-cyan-300/50"
            >
              {section.title}
            </a>
          ))}
        </nav>
      </header>

      <GuideContent guide={guide} />

      <GuideToolCards toolSlugs={guide.toolSlugs} />

      {relatedGuides.length > 0 && (
        <section className="space-y-3 border-t border-slate-200/80 pt-6 dark:border-white/10">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">延伸实操指南</h2>
            <Link href="/guides" className="text-xs font-medium text-emerald-700 hover:underline dark:text-cyan-300">
              查看全部指南 →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {relatedGuides.map((item) => (
              <Link
                key={item.slug}
                href={`/guides/${item.slug}`}
                className="group rounded-lg border border-slate-200/80 bg-white/85 p-4 transition-colors hover:border-emerald-300 dark:border-white/10 dark:bg-white/4 dark:hover:border-cyan-300/50"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.category}</p>
                <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-cyan-200">
                  {item.shortTitle}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-cyan-300">
                  阅读 <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
