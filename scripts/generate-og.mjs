// 名称: OG 分享图构建期预生成脚本
// 描述: 静态导出（Cloudflare Pages）下替代原 /api/og 动态路由，构建前把每个工具/国家/指南的 1200x630 分享图预生成到 public/og/
// 路径: Globokit/scripts/generate-og.mjs
// 作者: everettlabs
// 更新时间: 2026-12-12
//
// 由 package.json 的 prebuild 自动执行（npm run build 前）。数据直接从 lib 注册表读取，
// 新增工具/国家/指南时无需改本脚本，构建时自动补图；public/og/ 为生成产物，不提交仓库。

import React from 'react'
import { createRequire } from 'node:module'
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import * as esbuild from 'esbuild'

const require = createRequire(import.meta.url)
const { ImageResponse } = require('next/og')

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const outDir = path.join(rootDir, 'public', 'og')

// 用 esbuild 把 TS 数据模块打成一个 ESM 再导入，避免脚本里复制一份数据
async function loadSiteData() {
  const cacheDir = path.join(rootDir, 'node_modules', '.cache')
  await mkdir(cacheDir, { recursive: true })
  const bundlePath = path.join(cacheDir, 'globokit-og-data.mjs')
  await esbuild.build({
    stdin: {
      contents: [
        `export { TOOL_REGISTRY } from './lib/tools/registry'`,
        `export { COUNTRY_DATA } from './lib/tools/global-country-info'`,
        `export { TRADE_GUIDES } from './lib/guides/index'`,
        `export { SITE_NAME } from './lib/site'`,
      ].join('\n'),
      resolveDir: rootDir,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    alias: { '@': rootDir },
    outfile: bundlePath,
    logLevel: 'silent',
  })
  return import(pathToFileURL(bundlePath).href)
}

// 以下文案与版式与原 app/api/og/route.tsx 保持一致
const CATEGORY_EN_MAP = {
  财务报价: 'QUOTING & FINANCE',
  物流与装柜: 'LOGISTICS & LOADING',
  外贸沟通: 'TRADE COMMUNICATION',
  时间与节假日: 'TIME & HOLIDAYS',
  国家与货币: 'COUNTRIES & CURRENCIES',
  文件与格式转换: 'FILES & FORMATS',
  文本处理: 'TEXT UTILITIES',
  'VPS/站长工具': 'VPS & WEBMASTER',
}

const UPPERCASE_TOKENS = new Set(['rmb', 'lc', 'fx', 'vps', 'csv', 'json', 'yaml', 'fob', 'cif', 'ddp'])

function formatSlugTitle(slug) {
  return slug
    .split('-')
    .map((part) => {
      if (UPPERCASE_TOKENS.has(part)) return part.toUpperCase()
      if (part === 'to') return 'to'
      return part.charAt(0).toUpperCase() + part.slice(1)
    })
    .join(' ')
}

const h = React.createElement

function ogCard({ siteName, categoryLabel, headline, subtitle, routePath }) {
  return h(
    'div',
    {
      style: {
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '64px 72px',
        background: '#f8fafc',
        color: '#0f172a',
        fontFamily: 'sans-serif',
        border: '16px solid #0d9488',
      },
    },
    h(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        },
      },
      h(
        'div',
        { style: { display: 'flex', alignItems: 'center', gap: '14px' } },
        h('div', {
          style: {
            width: '18px',
            height: '18px',
            borderRadius: '4px',
            background: '#0d9488',
          },
        }),
        h(
          'span',
          { style: { fontSize: 30, fontWeight: 700, letterSpacing: '0.04em' } },
          siteName
        )
      ),
      h(
        'span',
        {
          style: {
            fontSize: 20,
            fontWeight: 600,
            color: '#0f766e',
            background: '#ccfbf1',
            padding: '8px 18px',
            borderRadius: '8px',
          },
        },
        categoryLabel
      )
    ),
    h(
      'div',
      { style: { display: 'flex', flexDirection: 'column', gap: '20px' } },
      h(
        'div',
        {
          style: {
            display: 'flex',
            fontSize: headline.length > 26 ? 52 : 62,
            fontWeight: 800,
            lineHeight: 1.15,
            color: '#0f172a',
          },
        },
        headline
      ),
      h(
        'div',
        { style: { display: 'flex', fontSize: 26, color: '#475569', lineHeight: 1.4 } },
        subtitle
      )
    ),
    h(
      'div',
      {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTop: '2px solid #e2e8f0',
          paddingTop: '28px',
          fontSize: 22,
          color: '#475569',
        },
      },
      h('span', null, '100% Browser-Local · Free · No Sign-up'),
      h('span', { style: { fontWeight: 700, color: '#0f766e' } }, routePath)
    )
  )
}

async function renderPng(cardProps) {
  const response = new ImageResponse(ogCard(cardProps), { width: 1200, height: 630 })
  return Buffer.from(await response.arrayBuffer())
}

async function main() {
  const startedAt = Date.now()
  const { TOOL_REGISTRY, COUNTRY_DATA, TRADE_GUIDES, SITE_NAME } = await loadSiteData()

  const jobs = []
  for (const tool of TOOL_REGISTRY) {
    jobs.push({
      file: `tool-${tool.slug}.png`,
      props: {
        siteName: SITE_NAME,
        categoryLabel: CATEGORY_EN_MAP[tool.category] ?? 'GLOBAL TRADE TOOLKIT',
        headline: formatSlugTitle(tool.slug),
        subtitle: `Free online trade utility · Updated ${tool.updatedAt} · Runs 100% locally in your browser`,
        routePath: `globokit.com${tool.href}`,
      },
    })
  }
  for (const country of COUNTRY_DATA) {
    jobs.push({
      file: `country-${country.iso2.toLowerCase()}.png`,
      props: {
        siteName: SITE_NAME,
        categoryLabel: `TRADE PROFILE · ${country.iso2}`,
        headline: `${country.name_en} Trade Guide`,
        subtitle: `Currency ${country.currency_code} · Dial ${country.dial_code} · ${country.voltage} · 2026-2027 Holidays`,
        routePath: `globokit.com/country/${country.iso2.toLowerCase()}`,
      },
    })
  }
  for (const guide of TRADE_GUIDES) {
    jobs.push({
      file: `guide-${guide.slug}.png`,
      props: {
        siteName: SITE_NAME,
        categoryLabel: 'PRACTICAL TRADE GUIDE',
        headline: guide.enTitle,
        subtitle: `Formulas · Comparison Tables · ${guide.toolSlugs.length} Linked Calculators · Updated ${guide.updatedAt}`,
        routePath: `globokit.com/guides/${guide.slug}`,
      },
    })
  }

  // 清掉旧产物，避免工具/国家/指南删除后留下孤儿图
  await mkdir(outDir, { recursive: true })
  for (const name of await readdir(outDir)) {
    if (name.endsWith('.png')) await rm(path.join(outDir, name))
  }

  const concurrency = 8
  let index = 0
  let totalBytes = 0
  async function worker() {
    while (index < jobs.length) {
      const job = jobs[index++]
      const png = await renderPng(job.props)
      totalBytes += png.length
      await writeFile(path.join(outDir, job.file), png)
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)
  console.log(
    `[generate-og] ${jobs.length} images -> public/og/ (${(totalBytes / 1024 / 1024).toFixed(1)} MB) in ${seconds}s`
  )
}

main().catch((error) => {
  console.error('[generate-og] failed:', error)
  process.exit(1)
})
