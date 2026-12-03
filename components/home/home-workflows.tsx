// 名称: 首页业务流程
// 描述: 按外贸接单履约四阶段展示业务流程入口及对应工具数量（去渐变与玻璃拟态，强步骤层次）
// 路径: Globokit/components/home/home-workflows.tsx
// 作者: everettlabs
// 更新时间: 2026-12-03

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { HOME_TOOLS, WORKFLOW_GROUPS } from './home-data'

export function HomeWorkflows() {
  return (
    <section aria-label="外贸四阶段业务流" className="grid gap-4 lg:grid-cols-4">
      {WORKFLOW_GROUPS.map((workflow, index) => {
        const Icon = workflow.icon
        const workflowTools = workflow.toolIds.map((id) => HOME_TOOLS.find((tool) => tool.id === id)).filter(Boolean)
        const firstTool = workflowTools[0]
        const stepNo = String(index + 1).padStart(2, '0')

        return (
          <Link
            key={workflow.title}
            href={firstTool?.href ?? '/#tools'}
            className="workstation-card group flex flex-col justify-between p-5 hover:border-emerald-300 dark:hover:border-teal-400/50"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-emerald-700 dark:border-white/10 dark:bg-white/5 dark:text-teal-300">
                  <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                </div>
                <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                  STEP {stepNo}
                </span>
              </div>
              <p className="text-base font-semibold text-slate-950 group-hover:text-emerald-700 dark:text-white dark:group-hover:text-teal-200">
                {workflow.title}
              </p>
              <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-400">{workflow.caption}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs font-medium text-slate-500 dark:border-white/10 dark:text-slate-400">
              <span className="tabular-nums">{workflowTools.length} 款工具</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-teal-300">
                进入流程
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        )
      })}
    </section>
  )
}
