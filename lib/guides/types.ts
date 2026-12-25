// 名称: 外贸实操指南类型定义
// 描述: 定义决策型外贸实操指南的数据结构，包含公式、对比表、步骤、工具互链与 FAQ
// 路径: Globokit/lib/guides/types.ts
// 作者: everettlabs
// 更新时间: 2026-12-01

export type GuideCategory = '报价与财务' | '物流与装柜' | '单证与收款' | '客户开发与沟通'

export interface GuideFormula {
  label: string
  expression: string
  note: string
}

export interface GuideTable {
  title: string
  headers: string[]
  rows: string[][]
  caption?: string
}

export interface GuideSection {
  id: string
  title: string
  paragraphs: string[]
  bullets?: string[]
  formulas?: GuideFormula[]
  table?: GuideTable
}

export interface GuideFaq {
  question: string
  answer: string
}

export interface TradeGuide {
  slug: string
  title: string
  shortTitle: string
  enTitle: string
  category: GuideCategory
  summary: string
  seoTitle: string
  seoDescription: string
  keywords: string[]
  readingMinutes: number
  updatedAt: string
  keyTakeaways: string[]
  toolSlugs: string[]
  sections: GuideSection[]
  faqs: GuideFaq[]
}
