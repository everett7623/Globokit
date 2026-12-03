// 名称: 页头组件
// 描述: 网站顶部容器，集成Logo与导航栏，支持粘性定位和毛玻璃效果
// 路径: Globokit/components/layout/header.tsx
// 作者: everettlabs
// 更新时间: 2026-01-12

import Link from 'next/link'
import Image from 'next/image'
import { Navigation } from './navigation'

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 w-full border-b border-slate-200/90 bg-white/95 dark:border-white/10 dark:bg-slate-950/95">
      <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 whitespace-nowrap transition-opacity hover:opacity-95">
          <Image 
            src="/logo.png" 
            alt="Globokit Logo" 
            width={140}
            height={40}
            priority
            className="h-9 w-auto shrink-0 object-contain"
            style={{ width: 'auto', height: '36px' }}
          />
          <span className="hidden shrink-0 whitespace-nowrap rounded-md border border-emerald-200/80 bg-emerald-50/80 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700 dark:border-teal-400/20 dark:bg-teal-400/10 dark:text-teal-200 2xl:inline-flex">
            Trade Desk
          </span>
        </Link>

        <Navigation />
      </div>
    </header>
  )
}
