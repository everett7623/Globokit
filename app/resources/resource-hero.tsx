// 名称: 资源页主视觉
// 描述: 展示外贸业务资源页定位、返回工作台入口与合规使用边界（精密工作台风格）
// 路径: Globokit/app/resources/resource-hero.tsx
// 作者: everettlabs
// 更新时间: 2026-12-07

import Link from 'next/link'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

export function ResourceHero() {
  return (
    <section className="workstation-card p-6 md:p-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
        <div>
          <Link
            href="/"
            className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 transition-colors hover:text-emerald-800 dark:text-teal-300 dark:hover:text-teal-200"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            返回工具工作台
          </Link>

          <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-800 dark:border-white/10 dark:bg-white/5 dark:text-teal-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 dark:bg-teal-400" aria-hidden="true" />
            Business Resources
          </div>

          <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-slate-950 md:text-4xl dark:text-white">
            外贸业务资源精选
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 md:text-base dark:text-slate-300">
            把客户开发、邮件与安全检测、市场竞品调研、以图搜图找货、代理网络、主机建站、域名、账号支付、AI 效率与验证资源统一收纳，作为工具站之外的业务补充入口。
          </p>
        </div>

        <div className="rounded-md border border-amber-200/90 bg-amber-50/70 p-4 dark:border-amber-300/20 dark:bg-amber-300/10">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-950 dark:text-amber-200">
            <ShieldCheck className="h-4 w-4 text-amber-700 dark:text-amber-300" aria-hidden="true" />
            使用边界
          </div>
          <p className="mt-2 text-xs leading-6 text-amber-900/90 dark:text-amber-100/90">
            资源仅用于合法公开信息调研、业务测试、订阅支付与团队管理，避免用于绕过平台规则、批量滥用或侵权采集。
          </p>
        </div>
      </div>
    </section>
  )
}
