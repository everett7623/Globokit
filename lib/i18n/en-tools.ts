// 名称: 英文版 Top 15 外贸工具注册表
// 描述: 维护面向海外搜索流量的 15 款高频外贸工具英文元数据、公式与 FAQ，用于 /en 与 hreflang 双向映射
// 路径: Globokit/lib/i18n/en-tools.ts
// 作者: everettlabs
// 更新时间: 2026-12-29

import { EN_EXTRA_TOOLS } from './en-tools-extra'

export interface EnToolFaq {
  question: string
  answer: string
}

export interface EnToolMeta {
  slug: string
  title: string
  shortTitle: string
  category: 'Quoting & Finance' | 'Logistics & Loading' | 'Trade Documents' | 'Trade Reference'
  description: string
  seoTitle: string
  seoDescription: string
  keywords: string[]
  formula?: string
  highlights: string[]
  hasEnCalculator: boolean
  faqs: EnToolFaq[]
}

export const EN_TOP_TOOLS: EnToolMeta[] = [
  {
    slug: 'quote-calculator',
    title: 'Export Quotation & Margin Calculator (FOB / CIF / DDP)',
    shortTitle: 'Export Quote Calculator',
    category: 'Quoting & Finance',
    description: 'Calculate FOB, CFR, CIF, DAP, and DDP export unit prices from factory cost, freight, insurance, duties, commission, and target margin.',
    seoTitle: 'Free Export Quotation & Margin Calculator (EXW/FOB/CIF/DDP) | Globokit',
    seoDescription: 'Browser-local export price calculator for EXW, FCA, FOB, CFR, CIF, and DDP terms. Compute unit price, breakeven price, and net profit margin instantly.',
    keywords: ['export quote calculator', 'FOB CIF calculator', 'DDP pricing calculator', 'export margin calculator'],
    formula: 'Unit Price = Effective Cost ÷ (1 − Commission% − PaymentFee% − Margin%) ÷ Quantity ÷ FX Rate',
    highlights: ['Covers all 11 Incoterms 2020 cost boundaries', 'Supports target margin and known-price modes', 'Runs 100% locally in your browser'],
    hasEnCalculator: true,
    faqs: [
      { question: 'How do I calculate FOB price from factory cost?', answer: 'Add domestic trucking and export customs/port charges to factory cost, deduct any applicable export tax rebate, divide by (1 − commission − payment fee − target margin), and convert by your FX rate.' },
      { question: 'Does Globokit upload my pricing or cost data?', answer: 'No. Every calculation runs strictly inside your browser with no account or backend storage.' },
    ],
  },
  {
    slug: 'container-load-calculator',
    title: 'Container Load & CBM Calculator (20GP / 40GP / 40HQ / 45HQ)',
    shortTitle: 'Container Load Calculator',
    category: 'Logistics & Loading',
    description: 'Estimate cartons per container, mixed-orientation residual space fill, CBM utilization, and payload limits for 20GP, 40GP, 40HQ, and 45HQ containers.',
    seoTitle: 'Free Container Load & CBM Calculator (20GP/40GP/40HQ) | Globokit',
    seoDescription: 'Calculate how many cartons fit in a 20ft or 40ft high-cube shipping container with mixed-orientation residual packing, upright constraints, and carton bulge clearance.',
    keywords: ['container load calculator', 'CBM calculator', '40HQ carton calculator', '20GP loading calculator'],
    formula: 'Carton CBM = (L × W × H in cm) ÷ 1,000,000; Max Cartons = min(Geometry + Residual Fill, Max Payload ÷ Gross Weight)',
    highlights: ['90-degree residual space mixed packing', 'Keep-upright (This Side Up) & door height checks', 'Carton bulge clearance (0 / 1 / 2 cm)'],
    hasEnCalculator: true,
    faqs: [
      { question: 'How many CBM realistically fit in a 40HQ container?', answer: 'Although a 40HQ has 76.3 CBM theoretical volume, realistic carton loading is typically 65–68 CBM depending on carton dimensions and clearance.' },
      { question: 'Why does mixed orientation fit more cartons?', answer: 'Rotating cartons 90 degrees in the remaining width or length strip of each layer recovers 10%–15% of wasted container space.' },
    ],
  },
  {
    slug: 'air-freight-calculator',
    title: 'Air Freight & Express Chargeable Weight Calculator',
    shortTitle: 'Air Chargeable Weight',
    category: 'Logistics & Loading',
    description: 'Compare actual gross weight vs. volumetric weight using /5000 (DHL/FedEx/UPS) or /6000 (air cargo) divisors and estimate total freight cost.',
    seoTitle: 'Air Freight & Express Chargeable Weight Calculator (/5000 & /6000) | Globokit',
    seoDescription: 'Calculate volumetric weight, chargeable weight, fuel surcharge, and total shipping cost for air cargo (/6000) and international express (/5000).',
    keywords: ['air freight chargeable weight calculator', 'volumetric weight calculator', 'DIM weight 5000 vs 6000'],
    formula: 'Volumetric Weight (kg) = L × W × H (cm) ÷ Divisor (5000 or 6000); Chargeable Weight = max(Actual Weight, Volumetric Weight)',
    highlights: ['Instant /5000 express vs /6000 air cargo switch', 'Fuel surcharge, minimum charge & handling fee included', 'Highlights actual vs. volumetric billing basis'],
    hasEnCalculator: true,
    faqs: [
      { question: 'What is the difference between /5000 and /6000?', answer: 'Express couriers (DHL, FedEx, UPS) use 5000 (200 kg/CBM), while traditional air freight uses 6000 (166.67 kg/CBM), making /5000 20% heavier for bulky cargo.' },
      { question: 'How is chargeable weight determined?', answer: 'Carriers compare total gross weight and total volumetric weight and always bill by whichever is greater.' },
    ],
  },
  {
    slug: 'cargo-insurance-calculator',
    title: 'Marine Cargo Insurance Calculator (110% CIF Formula)',
    shortTitle: 'Cargo Insurance Calculator',
    category: 'Logistics & Loading',
    description: 'Convert FOB or CFR cargo value to CIF, compute the standard 110% insured amount, and break down base marine and war risk premiums.',
    seoTitle: 'Free Marine Cargo Insurance Calculator (110% CIF Premium) | Globokit',
    seoDescription: 'Calculate CIF value, 110% insured amount, and cargo insurance premium from FOB, CFR, or CIF value with base and war risk rate breakdown.',
    keywords: ['cargo insurance calculator', 'CIF insurance formula', '110% marine insurance calculator'],
    formula: 'CIF = (FOB + Freight) ÷ (1 − 1.1 × Total Insurance Rate); Premium = CIF × 1.1 × Total Rate',
    highlights: ['Supports FOB, CFR, and CIF input bases', 'Separates base marine and war risk premiums', 'Standard 110% insured value markup built in'],
    hasEnCalculator: true,
    faqs: [
      { question: 'Why is marine cargo insurance normally 110% of CIF value?', answer: 'Under Incoterms 2020 and UCP600, 110% covers the CIF invoice value plus an extra 10% for anticipated buyer profit and claim expenses.' },
      { question: 'Why is CIF divided by (1 − 1.1 × rate)?', answer: 'Because the insurance premium itself is part of the CIF value, so the formula solves recursively for the inclusive CIF price.' },
    ],
  },
  {
    slug: 'lc-discount-calculator',
    title: 'Letter of Credit (L/C) Discounting Calculator',
    shortTitle: 'L/C Discount Calculator',
    category: 'Quoting & Finance',
    description: 'Estimate usance L/C discounting interest on a 360-day basis, net proceeds, and effective annualized financing cost compared with sight payment.',
    seoTitle: 'Usance L/C Discounting & Net Proceeds Calculator | Globokit',
    seoDescription: 'Calculate usance Letter of Credit discounting interest (360-day convention), acceptance fee, net proceeds, and effective APR.',
    keywords: ['LC discount calculator', 'usance letter of credit interest', 'trade finance discounting calculator'],
    formula: 'Discount Interest = Face Amount × Discount Rate% × (Tenor Days ÷ 360)',
    highlights: ['Standard 360-day international trade finance convention', 'Includes acceptance & cable fees in effective APR', 'Side-by-side sight L/C net proceeds comparison'],
    hasEnCalculator: true,
    faqs: [
      { question: 'When is discounting a usance L/C worth it?', answer: 'Discounting is generally favorable when the effective annualized cost is lower than your own borrowing rate or capital return.' },
      { question: 'Why does the calculator use 360 days instead of 365?', answer: 'USD and EUR international trade finance bills predominantly follow the ACT/360 money-market day-count convention.' },
    ],
  },
  {
    slug: 'ocean-freight-calculator',
    title: 'Sea Freight Cost Breakdown Calculator (FCL / LCL)',
    shortTitle: 'Sea Freight Breakdown',
    category: 'Logistics & Loading',
    description: 'Consolidate ocean freight, origin port fees, trucking, customs, insurance, and destination charges into per-CBM and per-unit landed shipping cost.',
    seoTitle: 'Sea Freight Cost Breakdown Calculator (FCL & LCL per CBM) | Globokit',
    seoDescription: 'Break down FCL and LCL sea freight quotes including ocean freight, THC, trucking, customs, and destination charges into per-unit and per-CBM cost.',
    keywords: ['sea freight cost calculator', 'FCL LCL cost breakdown', 'per CBM freight calculator'],
    formula: 'Unit Shipping Cost = (Ocean Freight + Origin Fees + Destination Fees + Insurance) ÷ Total Quantity',
    highlights: ['Supports both FCL container and LCL minimum-CBM billing', 'Converts USD freight and local charges into one sheet', 'Outputs per-CBM, per-container, and per-unit cost'],
    hasEnCalculator: false,
    faqs: [
      { question: 'When should I switch from LCL to a 20GP FCL container?', answer: 'Once cargo volume reaches 15–18 CBM, FCL often costs less overall because LCL destination deconsolidation charges escalate quickly.' },
    ],
  },
  {
    slug: 'invoice-generator',
    title: 'Commercial Invoice & Proforma Invoice Generator (Free PDF)',
    shortTitle: 'CI / PI Invoice Generator',
    category: 'Trade Documents',
    description: 'Create clean A4 Commercial Invoices (CI) and Proforma Invoices (PI) with Incoterms, bank details, English amount-in-words, and local company header memory.',
    seoTitle: 'Free Commercial & Proforma Invoice Generator (A4 PDF) | Globokit',
    seoDescription: 'Generate print-ready A4 Commercial Invoices and Proforma Invoices locally in your browser with automatic English amount in words and zero sign-up.',
    keywords: ['commercial invoice generator', 'proforma invoice maker', 'free export invoice PDF'],
    highlights: ['Switch between Commercial Invoice and Proforma Invoice', 'Automatic English amount in words (SAY TOTAL)', 'Local browser memory for your company letterhead'],
    hasEnCalculator: false,
    faqs: [
      { question: 'Are my buyer details and prices saved on a server?', answer: 'No. Everything stays strictly inside your browser and prints directly to A4 PDF.' },
    ],
  },
  {
    slug: 'packing-list-generator',
    title: 'Export Packing List Generator (Excel Paste & CSV/PDF)',
    shortTitle: 'Packing List Generator',
    category: 'Trade Documents',
    description: 'Paste carton line items straight from Excel, auto-sum cartons, gross/net weight, and CBM, and export print-ready A4 PDF or UTF-8 CSV.',
    seoTitle: 'Free Export Packing List Generator (Excel Paste & PDF) | Globokit',
    seoDescription: 'Create A4 export packing lists in seconds by pasting rows from Excel. Auto-totals cartons, G.W., N.W., and CBM with local draft auto-save.',
    keywords: ['packing list generator', 'export packing list template', 'carton CBM gross net weight'],
    highlights: ['Bulk paste directly from Excel spreadsheets', 'Auto-totals cartons, pieces, G.W., N.W., and CBM', 'Export A4 PDF or BOM-safe CSV for Excel'],
    hasEnCalculator: false,
    faqs: [
      { question: 'Can I reuse my exporter company header across documents?', answer: 'Yes. Save your company header once locally and apply it across Commercial Invoice, Packing List, and Shipping Mark tools.' },
    ],
  },
  {
    slug: 'shipping-mark-generator',
    title: 'Shipping Mark Generator (Standard Carton & FBA Labels)',
    shortTitle: 'Shipping Mark Generator',
    category: 'Trade Documents',
    description: 'Generate standardized outer carton shipping marks, range or individual carton numbering (1 OF 50), and FBA-ready labels.',
    seoTitle: 'Free Carton Shipping Mark Generator (Standard & FBA) | Globokit',
    seoDescription: 'Create outer carton shipping marks with consignee code, PO number, destination port, carton numbering, G.W., dimensions, and MADE IN CHINA.',
    keywords: ['shipping mark generator', 'carton mark maker', 'export box label generator'],
    highlights: ['Built-in Standard, Amazon FBA, and Heavy Carton presets', 'Supports range (1-50) and per-carton (1 OF 50) labels', 'One-click copy for thermal label printers'],
    hasEnCalculator: false,
    faqs: [
      { question: 'Where should shipping marks be printed on export cartons?', answer: 'Print shipping marks on at least two adjacent sides of each outer carton with waterproof ink and minimum 2 cm character height.' },
    ],
  },
  {
    slug: 'incoterms',
    title: 'Incoterms 2020 Quick Reference Chart (EXW to DDP)',
    shortTitle: 'Incoterms 2020 Chart',
    category: 'Trade Reference',
    description: 'Compare all 11 Incoterms 2020 rules side by side: cost allocation, risk transfer point, transport mode suitability, and insurance obligation.',
    seoTitle: 'Incoterms 2020 Quick Reference Chart (EXW, FOB, CIF, DDP) | Globokit',
    seoDescription: 'Interactive Incoterms 2020 chart detailing seller vs. buyer cost obligations and risk transfer points across all 11 international trade terms.',
    keywords: ['Incoterms 2020 chart', 'FOB vs CIF vs DDP', 'international trade terms guide'],
    highlights: ['All 11 official Incoterms 2020 rules', 'Clear cost vs. risk transfer comparison', 'Linked directly to FOB/CIF/DDP quotation calculator'],
    hasEnCalculator: false,
    faqs: [
      { question: 'Which Incoterms 2020 rules are sea-only?', answer: 'FAS, FOB, CFR, and CIF apply exclusively to sea and inland waterway transport. Use FCA, CPT, or CIP for air, express, and containerized multimodal shipments.' },
    ],
  },
  ...EN_EXTRA_TOOLS,
]

const EN_TOOL_MAP = new Map<string, EnToolMeta>(EN_TOP_TOOLS.map((tool) => [tool.slug, tool]))

export function getEnToolBySlug(slug: string): EnToolMeta | undefined {
  return EN_TOOL_MAP.get(slug)
}

export function isEnToolSlug(slug: string): boolean {
  return EN_TOOL_MAP.has(slug)
}

export function getAllEnToolSlugs(): string[] {
  return EN_TOP_TOOLS.map((tool) => tool.slug)
}
