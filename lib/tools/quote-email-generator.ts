// 名称: 外贸英文报价邮件生成算法
// 描述: 按贸易术语（EXW/FOB/CFR/CIF/DAP/DDP）、阶梯报价、交期、付款条件与语气风格生成地道 B2B 英文报价邮件与防坑检查提示
// 路径: Globokit/lib/tools/quote-email-generator.ts
// 作者: everettlabs
// 更新时间: 2026-12-29

export type QuoteEmailStyle = 'formal' | 'repeat' | 'tiered'
export type QuoteIncoterm = 'EXW' | 'FOB' | 'CFR' | 'CIF' | 'DAP' | 'DDP'
export type QuoteCurrency = 'USD' | 'EUR' | 'GBP' | 'CNY'

export interface QuotePriceTier {
  moq: number
  unit: string
  unitPrice: number
}

export interface QuoteEmailInput {
  style: QuoteEmailStyle
  buyerName: string
  buyerCompany: string
  productName: string
  incoterm: QuoteIncoterm
  portOrCity: string
  currency: QuoteCurrency
  tiers: QuotePriceTier[]
  leadTimeDays: number
  paymentTerms: string
  validityDays: number
  highlightNote: string
  senderName: string
}

export interface QuoteChecklistTip {
  id: string
  level: 'info' | 'warning'
  text: string
}

export interface QuoteEmailResult {
  subject: string
  body: string
  fullEmailText: string
  termLine: string
  checklist: QuoteChecklistTip[]
}

const CURRENCY_SYMBOLS: Record<QuoteCurrency, string> = {
  USD: 'USD ',
  EUR: 'EUR ',
  GBP: 'GBP ',
  CNY: 'CNY ',
}

export const PAYMENT_PRESETS = [
  '30% T/T deposit, 70% balance against B/L copy',
  '30% T/T deposit, 70% T/T before shipment',
  '100% T/T in advance (for sample / trial order)',
  '100% irrevocable L/C at sight',
] as const

export const DEFAULT_QUOTE_EMAIL_INPUT: QuoteEmailInput = {
  style: 'formal',
  buyerName: 'Alex Morgan',
  buyerCompany: 'Nordic Homeware GmbH',
  productName: '304 Stainless Steel Vacuum Tumbler (20oz, Powder Coated)',
  incoterm: 'FOB',
  portOrCity: 'Ningbo',
  currency: 'USD',
  tiers: [
    { moq: 500, unit: 'pcs', unitPrice: 4.85 },
    { moq: 2000, unit: 'pcs', unitPrice: 4.45 },
    { moq: 5000, unit: 'pcs', unitPrice: 4.18 },
  ],
  leadTimeDays: 25,
  paymentTerms: PAYMENT_PRESETS[0],
  validityDays: 15,
  highlightNote: 'LFGB & FDA food-grade certified; includes 1-color laser engraved logo and standard export carton.',
  senderName: 'Everett Zhang | Export Manager',
}

function formatPrice(currency: QuoteCurrency, price: number): string {
  return `${CURRENCY_SYMBOLS[currency]}${price.toFixed(2)}`
}

function formatNumber(n: number): string {
  return n.toLocaleString('en-US')
}

function buildChecklist(input: QuoteEmailInput, validTiers: QuotePriceTier[]): QuoteChecklistTip[] {
  const tips: QuoteChecklistTip[] = []
  const place = input.portOrCity.trim()

  if (input.incoterm === 'FOB') {
    tips.push({
      id: 'fob-port',
      level: 'info',
      text: `FOB 后必须接起运港（当前：FOB ${place}），风险在货物装上指定船只时转移给买方。`,
    })
  } else if (input.incoterm === 'CIF' || input.incoterm === 'CFR') {
    tips.push({
      id: 'cif-port',
      level: 'warning',
      text: `${input.incoterm} 后应填写海外目的港而非国内起运港（当前：${input.incoterm} ${place}）；海运费近期波动大时建议缩短报价有效期。`,
    })
    if (input.incoterm === 'CIF') {
      tips.push({
        id: 'cif-insurance',
        level: 'info',
        text: 'CIF 条款卖方须按发票金额 110% 投保货运险，请确认单价已计入保费。',
      })
    }
  } else if (input.incoterm === 'DDP' || input.incoterm === 'DAP') {
    tips.push({
      id: 'ddp-duty',
      level: 'warning',
      text: `${input.incoterm} 需送达买方指定目的地（当前：${place}）。${input.incoterm === 'DDP' ? 'DDP 包含目的国进口关税与增值税，发报价前务必与货代锁死双清税率。' : 'DAP 不含目的国进口清关与税费，建议在邮件中显式写明。'}`,
    })
  }

  if (input.validityDays > 30) {
    tips.push({
      id: 'long-validity',
      level: 'warning',
      text: `当前报价有效期为 ${input.validityDays} 天偏长，汇率与海运费波动期建议控制在 7–15 天。`,
    })
  }

  for (let i = 1; i < validTiers.length; i += 1) {
    if (validTiers[i].moq > validTiers[i - 1].moq && validTiers[i].unitPrice > validTiers[i - 1].unitPrice) {
      tips.push({
        id: 'tier-inversion',
        level: 'warning',
        text: `第 ${i + 1} 档数量更高但单价高于前一档，请核对阶梯单价是否录反。`,
      })
      break
    }
  }

  if (/t\/t/i.test(input.paymentTerms) && !/our/i.test(input.paymentTerms)) {
    tips.push({
      id: 'tt-bank-charge',
      level: 'info',
      text: '小额 T/T 订单可在正式 PI 中补充注明中转行手续费由买方承担（OUR），避免入账短收 $25–$50。',
    })
  }

  return tips
}

export function generateQuoteEmail(input: QuoteEmailInput): QuoteEmailResult {
  const product = input.productName.trim()
  if (!product) {
    throw new Error('请输入产品名称或规格型号')
  }
  const portOrCity = input.portOrCity.trim()
  if (!portOrCity) {
    throw new Error('请输入贸易术语对应的港口或交付城市（如 Ningbo / Hamburg）')
  }
  if (!Array.isArray(input.tiers) || input.tiers.length === 0 || input.tiers.length > 5) {
    throw new Error('请配置 1–5 档有效报价阶梯')
  }
  for (let idx = 0; idx < input.tiers.length; idx += 1) {
    const tier = input.tiers[idx]
    if (!Number.isFinite(tier.moq) || tier.moq <= 0) {
      throw new Error(`第 ${idx + 1} 档起订量（MOQ）必须大于 0`)
    }
    if (!Number.isFinite(tier.unitPrice) || tier.unitPrice <= 0) {
      throw new Error(`第 ${idx + 1} 档单价必须大于 0`)
    }
  }
  if (!Number.isInteger(input.leadTimeDays) || input.leadTimeDays < 1 || input.leadTimeDays > 365) {
    throw new Error('生产交期需为 1–365 之间的整数天数')
  }
  if (!Number.isInteger(input.validityDays) || input.validityDays < 1 || input.validityDays > 180) {
    throw new Error('报价有效期需为 1–180 之间的整数天数')
  }

  const buyer = input.buyerName.trim() || 'Purchasing Team'
  const company = input.buyerCompany.trim()
  const payment = input.paymentTerms.trim() || PAYMENT_PRESETS[0]
  const highlight = input.highlightNote.trim()
  const sender = input.senderName.trim() || 'Export Sales Team'
  const termLine = `${input.incoterm} ${portOrCity} (Incoterms 2020)`

  const sortedTiers = [...input.tiers].sort((a, b) => a.moq - b.moq)
  const priceLines = sortedTiers.map((tier) => {
    const unit = tier.unit.trim() || 'pcs'
    return `- MOQ ${formatNumber(tier.moq)} ${unit}: ${formatPrice(input.currency, tier.unitPrice)} / ${unit} (${input.incoterm} ${portOrCity})`
  })

  const companySuffix = company ? ` for ${company}` : ''
  let subject = `Quotation: ${product} (${input.incoterm} ${portOrCity})${companySuffix}`
  if (input.style === 'repeat') {
    subject = `Updated ${input.incoterm} ${portOrCity} Pricing: ${product}`
  } else if (input.style === 'tiered') {
    subject = `Volume Pricing Options: ${product} (${input.incoterm} ${portOrCity})`
  }

  let opening = `Thank you for your inquiry regarding ${product}. Based on your specifications, please find our official ${termLine} quotation below:`
  let closing = `Could you let us know which quantity tier best aligns with your upcoming purchasing plan? If you would like samples for quality evaluation first, I can arrange them right away.`

  if (input.style === 'repeat') {
    opening = `Great hearing from you again. Here is our updated ${termLine} pricing for ${product} based on current raw material and production schedules:`
    closing = `Let me know the target quantity for this batch so I can draft the Proforma Invoice (PI) and lock in the production slot for you.`
  } else if (input.style === 'tiered') {
    opening = `Thank you for sharing your target specs for ${product}. To help optimize your landed cost per unit, we have prepared tiered volume options under ${termLine}:`
    closing = `Many of our partners start with the entry tier to validate market response and move to the second tier on reorder. Let me know which option works best for your schedule.`
  }

  const specLines = [
    `Item: ${product}`,
    `Trade Term: ${termLine}`,
    ...priceLines,
    ...(highlight ? [`Specification & Packaging: ${highlight}`] : []),
    `Production Lead Time: ${input.leadTimeDays} days after deposit and artwork confirmation`,
    `Payment Terms: ${payment}`,
    `Quotation Validity: ${input.validityDays} days from today`,
  ]
  if (input.incoterm === 'DAP') {
    specLines.push('Note: Destination import customs clearance, duties, and local taxes are excluded under DAP.')
  }

  const body = [
    `Hi ${buyer},`,
    '',
    opening,
    '',
    specLines.join('\n'),
    '',
    closing,
    '',
    'Best regards,',
    sender,
  ].join('\n')

  return {
    subject,
    body,
    fullEmailText: `Subject: ${subject}\n\n${body}`,
    termLine,
    checklist: buildChecklist(input, sortedTiers),
  }
}
