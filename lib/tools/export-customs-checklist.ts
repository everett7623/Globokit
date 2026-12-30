// 名称: 出口报关与单证要素自查清单算法
// 描述: 按贸易方式、运输渠道与货物特性动态生成报关前自查清单、风险提醒与可复制核对报告
// 路径: Globokit/lib/tools/export-customs-checklist.ts
// 作者: everettlabs
// 更新时间: 2026-12-30

export type CustomsTradeMode = 'general-0110' | 'cbec-9710' | 'cbec-9810' | 'sample'
export type CustomsShippingMode = 'sea' | 'air' | 'express'
export type ChecklistGroup = '单证齐套' | '规范申报与 HS' | '检验检疫与合规' | '退税与风控'

export interface CustomsChecklistInput {
  tradeMode: CustomsTradeMode
  shippingMode: CustomsShippingMode
  needsTaxRebate: boolean
  needsInspection: boolean
  hasWoodPackaging: boolean
  hasBrandOrIp: boolean
  isBatteryOrHazmat: boolean
}

export interface CustomsChecklistItem {
  id: string
  group: ChecklistGroup
  title: string
  detail: string
  required: boolean
}

export interface CustomsChecklistResult {
  tradeModeLabel: string
  shippingModeLabel: string
  items: CustomsChecklistItem[]
  requiredCount: number
  optionalCount: number
  riskAlerts: string[]
}

export const DEFAULT_CUSTOMS_INPUT: CustomsChecklistInput = {
  tradeMode: 'general-0110',
  shippingMode: 'sea',
  needsTaxRebate: true,
  needsInspection: false,
  hasWoodPackaging: true,
  hasBrandOrIp: false,
  isBatteryOrHazmat: false,
}

const TRADE_MODE_LABELS: Record<CustomsTradeMode, string> = {
  'general-0110': '一般贸易（0110）',
  'cbec-9710': '跨境电商 B2B 直接出口（9710）',
  'cbec-9810': '跨境电商出口海外仓（9810）',
  sample: '货样广告品 / 商业样品',
}

const SHIPPING_MODE_LABELS: Record<CustomsShippingMode, string> = {
  sea: '海运（FCL / LCL）',
  air: '空运（Air Cargo）',
  express: '国际快递（DHL / FedEx / UPS）',
}

export function buildCustomsChecklist(input: CustomsChecklistInput): CustomsChecklistResult {
  const items: CustomsChecklistItem[] = [
    {
      id: 'ci-pl-contract',
      group: '单证齐套',
      title: '商业发票（CI）、装箱单（PL）与外贸合同三单一致',
      detail: '核对品名、数量、总价、币种、总箱数、毛净重（G.W. > N.W.）与成交方式逐项一致。',
      required: true,
    },
    {
      id: 'hs-elements',
      group: '规范申报与 HS',
      title: 'HS 编码与「规范申报要素」完整填写',
      detail: '按最新税则核对 10 位 HS 编码，补齐品牌类型、出口享惠情况、材质、规格型号、用途等要素。',
      required: true,
    },
    {
      id: 'country-of-origin',
      group: '规范申报与 HS',
      title: '外箱及商品本体原产国标识（MADE IN CHINA）核对',
      detail: '出口欧美澳加等市场需确保外箱唛头与单品标签均清晰印制原产国，防目的港扣关贴标罚款。',
      required: true,
    },
  ]

  const riskAlerts: string[] = []

  if (input.shippingMode === 'sea') {
    items.push({
      id: 'sea-so-vgm',
      group: '单证齐套',
      title: '订舱确认书（S/O）、报关草单与 VGM 重量申报一致',
      detail: '确保提单补料（SI）的件重尺与报关单完全一致，避免截单后产生改单费或查验延误。',
      required: true,
    })
  } else if (input.shippingMode === 'air') {
    items.push({
      id: 'air-awb-security',
      group: '单证齐套',
      title: '空运主/分运单（MAWB / HAWB）与非危保函齐备',
      detail: '空运安检严格，涉及液体、粉末、磁性或带电部件须提前备好航空运输条件鉴定报告。',
      required: true,
    })
  } else {
    items.push({
      id: 'express-invoice-eori',
      group: '单证齐套',
      title: '快递商业发票标注收件人税号（EORI / VAT / Tax ID）',
      detail: '明确 DDP/DDU 关税承担方，货值超限或退税样品需走正式报关而非简易快件清关。',
      required: true,
    })
  }

  if (input.tradeMode === 'cbec-9710') {
    items.push({
      id: 'cbec-9710-order',
      group: '单证齐套',
      title: '跨境电商 9710 电子订单与物流单传输核验',
      detail: '确认企业已完成跨境电商海关备案，且平台订单/独立站交易凭证与报关数据一致。',
      required: true,
    })
  } else if (input.tradeMode === 'cbec-9810') {
    items.push({
      id: 'cbec-9810-warehouse',
      group: '单证齐套',
      title: '9810 海外仓备案编号与仓租/入库协议存档',
      detail: '海外仓模式须提前完成海外仓备案，留存头程提单、入库单与后续销售回款凭证以备退税核查。',
      required: true,
    })
  } else if (input.tradeMode === 'sample') {
    items.push({
      id: 'sample-value',
      group: '规范申报与 HS',
      title: '样品合理货值申报（勿盲目写 1 USD）',
      detail: '发票注明 "Sample of No Commercial Value, Value for Customs Purpose Only"，但仍须填写真实合理估值。',
      required: true,
    })
  }

  if (input.needsInspection) {
    items.push({
      id: 'ciq-clearance',
      group: '检验检疫与合规',
      title: '法检商品电子底账数据号（通关单 / 商检换证凭条）',
      detail: '监管条件含 B 的商品必须提前向产地海关申请出境货物检验检疫，确认电子底账有效且数量匹配。',
      required: true,
    })
    riskAlerts.push('法检商品未提前办妥电子底账将无法放行，建议至少在截关前 5–7 个工作日完成商检申报。')
  }

  if (input.hasWoodPackaging) {
    items.push({
      id: 'ippc-fumigation',
      group: '检验检疫与合规',
      title: '实木包装 / 木托盘 IPPC 熏蒸标识与热处理证明',
      detail: '实木托盘/木箱须加施清晰 IPPC 标志（HT 或 MB），或改用免熏蒸胶合板/塑料托盘规避目的港退运。',
      required: true,
    })
    riskAlerts.push('出口欧美澳加时，无 IPPC 标识的实木包装极易触发整柜强制熏蒸或退运。')
  }

  if (input.hasBrandOrIp) {
    items.push({
      id: 'ip-authorization',
      group: '检验检疫与合规',
      title: '品牌授权书 / 商标注册证与海关知识产权备案核查',
      detail: '如商品或外箱印有客户商标/知名品牌，务必提前确认是否在海关总署知识产权保护系统备案并取得合法授权。',
      required: true,
    })
    riskAlerts.push('无授权印制已备案商标会被海关扣货没收并面临行政处罚，报关前务必查询海关知识产权备案库。')
  }

  if (input.isBatteryOrHazmat) {
    items.push({
      id: 'msds-un383',
      group: '检验检疫与合规',
      title: 'MSDS 化学品安全说明书、UN38.3 测试报告与危包证',
      detail: '锂电池或化工危险品须备齐有效期内 MSDS、UN38.3、1.2m 跌落报告及海/空运鉴定书，严禁瞒报冲货。',
      required: true,
    })
    riskAlerts.push('带电或危险品瞒报属于重大违规，船公司/航司罚款动辄上万美元并影响企业海关信用等级。')
  }

  if (input.needsTaxRebate) {
    items.push(
      {
        id: 'rebate-vat-invoice',
        group: '退税与风控',
        title: '进项增值税专用发票品名、单位与报关单完全匹配',
        detail: '确认供应商开票名称、第一法定计量单位与报关单一致，且开票金额与换汇成本处于合理区间。',
        required: true,
      },
      {
        id: 'rebate-archive',
        group: '退税与风控',
        title: '出口退税备案单证归档（合同、提单、货代/拖车费发票、收汇水单）',
        detail: '按「四流一致」原则留存电子/纸质备案单证，防范税务函调导致退税延迟。',
        required: false,
      }
    )
    if (input.tradeMode === 'sample') {
      riskAlerts.push('普通无偿货样通常不符合出口退税条件；如涉及退税请改按一般贸易（0110）正常报关收汇。')
    }
  }

  const requiredCount = items.filter((item) => item.required).length
  const optionalCount = items.length - requiredCount

  return {
    tradeModeLabel: TRADE_MODE_LABELS[input.tradeMode],
    shippingModeLabel: SHIPPING_MODE_LABELS[input.shippingMode],
    items,
    requiredCount,
    optionalCount,
    riskAlerts,
  }
}

export function buildCustomsChecklistSummary(
  result: CustomsChecklistResult,
  checkedIds: ReadonlySet<string>
): string {
  const doneCount = result.items.filter((item) => checkedIds.has(item.id)).length
  const lines = [
    `【出口报关前自查清单】`,
    `模式：${result.tradeModeLabel}｜渠道：${result.shippingModeLabel}｜进度：${doneCount}/${result.items.length}`,
    '',
    ...result.items.map((item) => `${checkedIds.has(item.id) ? '[x]' : '[ ]'} [${item.group}] ${item.title}${item.required ? '（必检）' : '（建议）'}`),
  ]
  if (result.riskAlerts.length > 0) {
    lines.push('', '重点风险提示：', ...result.riskAlerts.map((alert, idx) => `${idx + 1}. ${alert}`))
  }
  return lines.join('\n')
}
