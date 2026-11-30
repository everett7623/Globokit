// 名称: 外贸资源精选聚合入口
// 描述: 统一导出外贸业务资源类型与全量精选清单，驱动首页与 /resources 业务资源页
// 路径: Globokit/lib/partner-resources.ts
// 作者: everettlabs
// 更新时间: 2026-11-30

import { GROWTH_PARTNER_RESOURCES } from './partner-resources-growth'
import { INFRA_PARTNER_RESOURCES } from './partner-resources-infra'

export type PartnerResourceType =
  | '客户开发'
  | '代理网络'
  | '浏览器环境'
  | '企业数据'
  | '主机与建站'
  | '域名服务'
  | '账号与支付'
  | 'AI 工具'
  | '验证服务'

export interface PartnerResource {
  id: string
  name: string
  type: PartnerResourceType
  href: string
  description: string
  bestFor: string[]
  badge?: string
}

export const PARTNER_RESOURCES: PartnerResource[] = [
  ...GROWTH_PARTNER_RESOURCES,
  ...INFRA_PARTNER_RESOURCES,
]
