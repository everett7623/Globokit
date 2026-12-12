// 名称: 站点地图
// 描述: 基于工具注册表生成首页与工具页 sitemap
// 路径: Globokit/app/sitemap.ts
// 作者: everettlabs
// 更新时间: 2026-07-06

import type { MetadataRoute } from 'next'
import { getAllCountryCodes } from '@/lib/country-guide'
import { TRADE_GUIDES } from '@/lib/guides'
import { EN_TOP_TOOLS, isEnToolSlug } from '@/lib/i18n/en-tools'
import { SITE_URL } from '@/lib/site'
import { TOOL_REGISTRY } from '@/lib/tools/registry'

export const dynamic = 'force-static'

function absoluteUrl(path: string) {
  return new URL(path, SITE_URL).toString()
}

export default function sitemap(): MetadataRoute.Sitemap {
  const latestToolDate = TOOL_REGISTRY.reduce(
    (latest, tool) => (tool.updatedAt > latest ? tool.updatedAt : latest),
    '2026-01-01'
  )

  return [
    {
      url: absoluteUrl('/'),
      lastModified: new Date(latestToolDate),
      changeFrequency: 'weekly',
      priority: 1,
      alternates: {
        languages: {
          'zh-CN': absoluteUrl('/'),
          en: absoluteUrl('/en'),
        },
      },
    },
    {
      url: absoluteUrl('/en'),
      lastModified: new Date('2026-12-01'),
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: {
          'zh-CN': absoluteUrl('/'),
          en: absoluteUrl('/en'),
        },
      },
    },
    {
      url: absoluteUrl('/resources'),
      lastModified: new Date('2026-11-25'),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: absoluteUrl('/tools'),
      lastModified: new Date(latestToolDate),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: absoluteUrl('/guides'),
      lastModified: new Date('2026-12-01'),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: absoluteUrl('/country'),
      lastModified: new Date('2026-11-27'),
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: absoluteUrl('/faq'),
      lastModified: new Date('2026-11-25'),
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: absoluteUrl('/about'),
      lastModified: new Date('2026-11-25'),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: absoluteUrl('/privacy'),
      lastModified: new Date('2026-11-25'),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    ...TOOL_REGISTRY.map((tool) => ({
      url: absoluteUrl(tool.href),
      lastModified: new Date(tool.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: tool.badge === '热门' ? 0.9 : 0.8,
      ...(isEnToolSlug(tool.slug)
        ? {
            alternates: {
              languages: {
                'zh-CN': absoluteUrl(tool.href),
                en: absoluteUrl(`/en/tools/${tool.slug}`),
              },
            },
          }
        : {}),
    })),
    ...EN_TOP_TOOLS.map((tool) => ({
      url: absoluteUrl(`/en/tools/${tool.slug}`),
      lastModified: new Date('2026-12-01'),
      changeFrequency: 'monthly' as const,
      priority: 0.85,
      alternates: {
        languages: {
          'zh-CN': absoluteUrl(`/tools/${tool.slug}`),
          en: absoluteUrl(`/en/tools/${tool.slug}`),
        },
      },
    })),
    ...TRADE_GUIDES.map((guide) => ({
      url: absoluteUrl(`/guides/${guide.slug}`),
      lastModified: new Date(guide.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...getAllCountryCodes().map((code) => ({
      url: absoluteUrl(`/country/${code}`),
      lastModified: new Date('2026-11-27'),
      changeFrequency: 'yearly' as const,
      priority: 0.65,
    })),
  ]
}
