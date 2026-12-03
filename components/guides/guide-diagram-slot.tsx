// 名称: 指南专属矢量图分发槽位
// 描述: 根据指南 slug 自动渲染对应的出版级矢量 SVG 架构/决策图与规范图题
// 路径: Globokit/components/guides/guide-diagram-slot.tsx
// 作者: everettlabs
// 更新时间: 2026-12-03

import {
  DocsCollectionDiagram,
  ExportRebateBridgeDiagram,
  LcWorkflowDiagram,
} from './guide-diagrams-finance'
import {
  AirVolumetricDecisionDiagram,
  ContainerMixedPackingDiagram,
  IncotermsBoundaryDiagram,
} from './guide-diagrams-trade'

const DIAGRAM_META: Record<string, { figNo: string; title: string; render: () => React.ReactNode }> = {
  'fob-cif-ddp-pricing': {
    figNo: 'FIG. 01',
    title: 'Incoterms 2020 费用归属与风险转移节点对照图',
    render: () => <IncotermsBoundaryDiagram />,
  },
  'container-loading-cbm-guide': {
    figNo: 'FIG. 02',
    title: '40HQ 单层主区排布与宽边余量 90° 旋转混摆平面示意图',
    render: () => <ContainerMixedPackingDiagram />,
  },
  'air-freight-volumetric-weight': {
    figNo: 'FIG. 03',
    title: '空运 /6000 与国际快递 /5000 计费重判定及抛货降本链路',
    render: () => <AirVolumetricDecisionDiagram />,
  },
  'export-tax-rebate-profit': {
    figNo: 'FIG. 04',
    title: '外贸流通企业免退税与征退税差利润桥接图',
    render: () => <ExportRebateBridgeDiagram />,
  },
  'lc-discrepancy-and-discount': {
    figNo: 'FIG. 05',
    title: '信用证从 MT700 初审、27 项自查到远期贴现 5 步决策链路',
    render: () => <LcWorkflowDiagram />,
  },
  'export-docs-and-payment-collection': {
    figNo: 'FIG. 06',
    title: '外贸尾款逾期四档渐进催款升级阶梯图',
    render: () => <DocsCollectionDiagram />,
  },
}

export function GuideDiagramSlot({ slug }: { slug: string }) {
  const entry = DIAGRAM_META[slug]
  if (!entry) return null

  return (
    <figure className="workstation-card overflow-hidden p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 dark:border-white/10">
        <span className="font-mono text-[11px] font-semibold tracking-wider text-emerald-700 dark:text-teal-300">
          {entry.figNo} · 实操决策图解
        </span>
        <figcaption className="text-xs font-medium text-slate-600 dark:text-slate-300">
          {entry.title}
        </figcaption>
      </div>
      {entry.render()}
    </figure>
  )
}
