// 名称: 外贸实操指南注册表
// 描述: 聚合所有决策型外贸实操指南，提供按 slug、分类与关联工具反查的统一入口
// 路径: Globokit/lib/guides/index.ts
// 作者: everettlabs
// 更新时间: 2026-12-01

import { airFreightVolumetricWeightGuide } from './articles/air-freight-volumetric-weight'
import { cartonPackagingAndPalletGuide } from './articles/carton-packaging-and-pallet-guide'
import { coldEmailDeliverabilityGuide } from './articles/cold-email-deliverability-guide'
import { containerLoadingCbmGuide } from './articles/container-loading-cbm-guide'
import { exportCustomsDeclarationGuide } from './articles/export-customs-declaration-guide'
import { exportDocsAndPaymentCollectionGuide } from './articles/export-docs-and-payment-collection'
import { exportTaxRebateProfitGuide } from './articles/export-tax-rebate-profit'
import { fobCifDdpPricingGuide } from './articles/fob-cif-ddp-pricing'
import { internationalPaymentMethodsComparisonGuide } from './articles/international-payment-methods-comparison'
import { lcDiscrepancyAndDiscountGuide } from './articles/lc-discrepancy-and-discount'
import type { GuideCategory, TradeGuide } from './types'

export type { GuideCategory, GuideFaq, GuideFormula, GuideSection, GuideTable, TradeGuide } from './types'

export const GUIDE_CATEGORIES: GuideCategory[] = ['报价与财务', '物流与装柜', '单证与收款', '客户开发与沟通']

export const TRADE_GUIDES: TradeGuide[] = [
  fobCifDdpPricingGuide,
  containerLoadingCbmGuide,
  airFreightVolumetricWeightGuide,
  exportTaxRebateProfitGuide,
  lcDiscrepancyAndDiscountGuide,
  exportDocsAndPaymentCollectionGuide,
  internationalPaymentMethodsComparisonGuide,
  coldEmailDeliverabilityGuide,
  exportCustomsDeclarationGuide,
  cartonPackagingAndPalletGuide,
]

const GUIDE_MAP = new Map<string, TradeGuide>(TRADE_GUIDES.map((guide) => [guide.slug, guide]))

export function getGuideBySlug(slug: string): TradeGuide | undefined {
  return GUIDE_MAP.get(slug)
}

export function getAllGuideSlugs(): string[] {
  return TRADE_GUIDES.map((guide) => guide.slug)
}

export function getGuidesByCategory(): Record<GuideCategory, TradeGuide[]> {
  const grouped: Record<GuideCategory, TradeGuide[]> = {
    报价与财务: [],
    物流与装柜: [],
    单证与收款: [],
    客户开发与沟通: [],
  }
  for (const guide of TRADE_GUIDES) {
    grouped[guide.category].push(guide)
  }
  return grouped
}

export function getGuidesForTool(toolSlug: string): TradeGuide[] {
  return TRADE_GUIDES.filter((guide) => guide.toolSlugs.includes(toolSlug))
}

export function getRelatedGuides(currentSlug: string, limit = 3): TradeGuide[] {
  const current = GUIDE_MAP.get(currentSlug)
  return TRADE_GUIDES
    .filter((guide) => guide.slug !== currentSlug)
    .sort((a, b) => {
      const aSame = current && a.category === current.category ? 1 : 0
      const bSame = current && b.category === current.category ? 1 : 0
      return bSame - aSame
    })
    .slice(0, limit)
}
