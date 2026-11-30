// 名称: 外贸业务资源页
// 描述: 展示可配合 Globokit 工具站使用的外贸业务资源推荐，支持关键词筛选与分类导航
// 路径: Globokit/app/resources/page.tsx
// 作者: everettlabs
// 更新时间: 2026-11-30

import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { ResourceHero } from './resource-hero'
import { VISIBLE_RESOURCE_GROUPS } from './resource-page-data'
import { ResourcesDirectoryClient } from '@/components/resources/resources-directory-client'
import { PARTNER_RESOURCES } from '@/lib/partner-resources'
import { buildAbsoluteUrl, buildCollectionPageSchema } from '@/lib/seo-schema'
import { SITE_NAME } from '@/lib/site'

const resourcesTitle = `外贸业务资源精选 - 代理、主机、域名、账号与 AI 服务 | ${SITE_NAME}`
const resourcesDescription = '精选可配合 Globokit 工具站使用的外贸业务资源，覆盖客户开发、代理网络、浏览器环境、主机建站、域名服务、账号支付、AI 工具和验证服务。'

export const metadata: Metadata = {
  title: resourcesTitle,
  description: resourcesDescription,
  alternates: { canonical: '/resources' },
  openGraph: {
    title: resourcesTitle,
    description: resourcesDescription,
    url: buildAbsoluteUrl('/resources'),
    siteName: SITE_NAME,
    type: 'website',
    locale: 'zh_CN',
    images: [{ url: buildAbsoluteUrl('/opengraph-image'), width: 1200, height: 630, alt: resourcesTitle }],
  },
  twitter: {
    card: 'summary_large_image',
    title: resourcesTitle,
    description: resourcesDescription,
    images: [buildAbsoluteUrl('/opengraph-image')],
  },
}

export default function ResourcesPage() {
  const structuredData = buildCollectionPageSchema({
    name: resourcesTitle,
    description: resourcesDescription,
    path: '/resources',
    breadcrumbs: [
      { name: '首页', path: '/' },
      { name: '业务资源', path: '/resources' },
    ],
  })

  const stats = [
    { label: '资源数量', value: PARTNER_RESOURCES.length },
    { label: '业务分类', value: VISIBLE_RESOURCE_GROUPS.length },
    { label: '账号支付', value: PARTNER_RESOURCES.filter((resource) => resource.type === '账号与支付').length },
    {
      label: '主机域名',
      value: PARTNER_RESOURCES.filter((resource) => resource.type === '主机与建站' || resource.type === '域名服务').length,
    },
  ]

  return (
    <div className="space-y-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <ResourceHero />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div key={item.label} className="rounded-lg border border-white/70 bg-white/80 p-5 shadow-lg shadow-slate-900/4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60">
            <p className="text-3xl font-semibold text-slate-950 dark:text-white">{item.value}</p>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
          </div>
        ))}
      </section>

      <ResourcesDirectoryClient />

      <section className="flex flex-col gap-4 rounded-lg border border-slate-200/80 bg-white/80 p-5 shadow-lg shadow-slate-900/4 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-950 dark:text-white">回到工具主线</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">报价、装柜、国家资料和节假日仍然是站点的核心入口。</p>
        </div>
        <Link href="/#tools" className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-slate-950 px-4 text-sm font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-cyan-50">
          打开工具目录
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  )
}
