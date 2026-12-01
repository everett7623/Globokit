// 名称: 全局根布局
// 描述: 定义全站基础结构，包含SEO元数据、字体配置、Google Analytics统计及通用页头页脚
// 路径: Globokit/app/layout.tsx
// 作者: everettlabs
// 更新时间: 2026-01-12

import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { ThemeProvider } from '@/components/theme/theme-provider'
import Script from 'next/script'
import { buildAbsoluteUrl, buildRootGraphSchema } from '@/lib/seo-schema'
import { SITE_NAME, SITE_URL } from '@/lib/site'
import { TOOL_REGISTRY } from '@/lib/tools/registry'

const inter = Inter({ subsets: ['latin'] })
const toolCount = TOOL_REGISTRY.length
const siteDescription = `专为外贸从业者打造的在线工具平台，${toolCount} 个免费工具覆盖报价核算、装柜出货、单证制作（发票/装箱单/唛头）、收款催款与全球资料查询，全部在浏览器本地运行`
const ogImageUrl = buildAbsoluteUrl('/opengraph-image')

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: '/',
    languages: {
      'zh-CN': buildAbsoluteUrl('/'),
      en: buildAbsoluteUrl('/en'),
      'x-default': buildAbsoluteUrl('/'),
    },
  },
  title: `${SITE_NAME} - 外贸实用工具集`,
  description: siteDescription,
  keywords: '外贸工具,外贸报价,利润计算,人民币大写,英文大小写,特殊字符,数字转英文,中文拼音,国际节假日,世界时间,货币符号,装柜计算,商业发票,装箱单',
  authors: [{ name: 'everettlabs' }],
  openGraph: {
    title: `${SITE_NAME} - 外贸实用工具集`,
    description: `专为外贸从业者打造的在线工具平台，${toolCount} 个免费工具覆盖报价、装柜、单证、收款全链路`,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'zh_CN',
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} - 外贸实用工具集`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} - 外贸实用工具集`,
    description: `专为外贸从业者打造的在线工具平台，${toolCount} 个免费工具覆盖报价、装柜、单证、收款全链路`,
    images: [ogImageUrl],
  },
  // 使用 PNG 图标，保持桌面与移动端显示一致
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/favicon.png',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const rootSchema = buildRootGraphSchema()

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
        <script
          id="site-structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: rootSchema }}
        />
        <script
          id="theme-init"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var storedTheme = localStorage.getItem('globokit-theme');
                  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                  var theme = storedTheme === 'light' || storedTheme === 'dark' ? storedTheme : (prefersDark ? 'dark' : 'light');
                  document.documentElement.classList.toggle('dark', theme === 'dark');
                  document.documentElement.style.colorScheme = theme;
                } catch (error) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-background text-foreground antialiased`}>
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            if (['globokit.com', 'www.globokit.com'].includes(window.location.hostname)) {
              window.dataLayer = window.dataLayer || [];
              window.gtag = function(){window.dataLayer.push(arguments);};
              window.gtag('js', new Date());
              window.gtag('config', 'G-JCBDVN470N');
              var analyticsScript = document.createElement('script');
              analyticsScript.async = true;
              analyticsScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-JCBDVN470N';
              document.head.appendChild(analyticsScript);
            }
          `}
        </Script>
        <ThemeProvider>
          <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[linear-gradient(180deg,#f8fafc_0%,#eef7f4_42%,#ffffff_100%)] pt-[72px] text-slate-950 dark:bg-[linear-gradient(180deg,#020617_0%,#0b1220_48%,#07111d_100%)] dark:text-slate-50">
            <div className="pointer-events-none fixed inset-0 z-0 opacity-70 dark:opacity-40 trade-grid-bg" />
            <Header />
            <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 lg:px-8 md:py-10">
              {children}
            </main>
            <Footer />
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}
