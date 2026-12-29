// 名称: 英文版扩展高频外贸工具清单（Top 11–15）
// 描述: 拆分维护外贸沟通、送达率自检、内容日历与收款风控 5 款高频英文版工具元数据
// 路径: Globokit/lib/i18n/en-tools-extra.ts
// 作者: everettlabs
// 更新时间: 2026-12-29

import type { EnToolMeta } from './en-tools'

export const EN_EXTRA_TOOLS: EnToolMeta[] = [
  {
    slug: 'email-spam-checker',
    title: 'B2B Cold Email Spam Word & Deliverability Checker',
    shortTitle: 'Cold Email Spam Checker',
    category: 'Trade Reference',
    description: 'Scan B2B export outreach emails locally for spam trigger phrases, fake RE:/FWD: prefixes, all-caps ratio, exclamation density, and risky URL shorteners.',
    seoTitle: 'Free Cold Email Spam Word & Deliverability Checker | Globokit',
    seoDescription: 'Check your B2B sales and export outreach emails for spam trigger words, URL shorteners, and formatting red flags 100% locally in your browser.',
    keywords: ['cold email spam checker', 'spam trigger words checker', 'email deliverability test', 'B2B outreach spam score'],
    highlights: ['Detects promotional, financial, bulk & phishing trigger words', 'Flags fake RE:/FWD: prefixes and bit.ly short links', '100% browser-local — zero email text uploaded'],
    hasEnCalculator: false,
    faqs: [
      { question: 'Why do B2B cold emails land in spam even without spam words?', answer: 'Missing SPF, DKIM, or DMARC DNS records, un-warmed sending domains, and public link shorteners are major spam triggers alongside copy issues.' },
      { question: 'Is my email draft sent to an external API?', answer: 'No. All lexical and structural checks execute strictly inside your browser.' },
    ],
  },
  {
    slug: 'quote-email-generator',
    title: 'Export Quotation Email Generator (EXW / FOB / CIF / DDP)',
    shortTitle: 'Quotation Email Generator',
    category: 'Quoting & Finance',
    description: 'Draft clean, spam-safe B2B export quotation emails with 1–4 MOQ price tiers, Incoterms 2020 named port/place rules, lead time, and payment terms.',
    seoTitle: 'Free B2B Export Quotation Email Generator (FOB/CIF/DDP) | Globokit',
    seoDescription: 'Generate professional English export quotation emails with tiered MOQ pricing, Incoterms 2020 port validation tips, lead time, and T/T or L/C payment terms.',
    keywords: ['export quotation email template', 'FOB CIF price quote email', 'B2B sales quotation generator'],
    highlights: ['Supports Formal First Quote, Tiered Volume & Repeat Order styles', 'Auto-checks Incoterms 2020 port and duty boundaries', 'Verified clean against spam trigger word filters'],
    hasEnCalculator: false,
    faqs: [
      { question: 'Should CIF be followed by the loading port or destination port?', answer: 'Under Incoterms 2020, CFR and CIF must always be followed by the named port of destination, whereas FOB is followed by the named port of shipment.' },
    ],
  },
  {
    slug: 'trade-content-calendar',
    title: 'Global Trade Holiday & Marketing Calendar Generator (171 Countries)',
    shortTitle: 'Trade Marketing Calendar',
    category: 'Trade Reference',
    description: 'Generate quarterly or full-year B2B outreach and social media schedules mapped to 2025–2027 public holidays across 171 countries, with CSV & Markdown export.',
    seoTitle: 'Global Trade Holiday & Marketing Content Calendar (171 Countries) | Globokit',
    seoDescription: 'Plan international B2B email outreach, order cut-off reminders, and social campaigns around 171 countries’ public holidays with pre-holiday lead times.',
    keywords: ['international holiday marketing calendar', 'B2B trade content calendar', 'export shipping cut-off planner'],
    highlights: ['Covers 171 trading nations for 2025–2027', 'Computes pre-holiday outreach & order cut-off dates', 'Exports clean Markdown tables and Excel-ready UTF-8 CSV'],
    hasEnCalculator: false,
    faqs: [
      { question: 'How far ahead of major overseas holidays should exporters send reminders?', answer: 'For high-impact holidays such as Christmas, Ramadan, or Golden Week, send production and shipping cut-off notices 14–21 days in advance.' },
    ],
  },
  {
    slug: 'email-signature-generator',
    title: 'HTML Business Email Signature Generator (Outlook & Gmail)',
    shortTitle: 'Email Signature Generator',
    category: 'Trade Documents',
    description: 'Build inline-table HTML and plain-text business email signatures compatible with Outlook, Gmail, Apple Mail, and Foxmail with automatic XSS escaping.',
    seoTitle: 'Free HTML Business Email Signature Generator (Outlook/Gmail) | Globokit',
    seoDescription: 'Create clean, table-based HTML email signatures for international sales teams with WhatsApp, phone, website, and company details — zero tracking pixels.',
    keywords: ['HTML email signature generator', 'Outlook Gmail signature maker', 'free B2B email signature'],
    highlights: ['Table-based inline CSS compatible with desktop Outlook & Gmail', 'No external tracking pixels or forced branding', 'Outputs both HTML source and plain-text fallback'],
    hasEnCalculator: false,
    faqs: [
      { question: 'Why do modern CSS flexbox signatures break in desktop Outlook?', answer: 'Classic Windows Outlook uses Microsoft Word’s rendering engine, so table-based layouts with inline styles remain the most reliable format.' },
    ],
  },
  {
    slug: 'payment-risk-guide',
    title: 'International Trade Payment Terms & Risk Matrix (T/T, L/C, D/P, O/A)',
    shortTitle: 'Payment Terms Risk Guide',
    category: 'Quoting & Finance',
    description: 'Compare exporter risk levels, cash-flow impact, bank fees, and safeguard clauses across T/T, Sight/Usance L/C, D/P, D/A, and Open Account (O/A).',
    seoTitle: 'International Trade Payment Terms Comparison (T/T vs L/C vs D/P) | Globokit',
    seoDescription: 'Evaluate risk levels, cash settlement speed, and practical protection tips for T/T, Letter of Credit, Documentary Collection (D/P, D/A), and Open Account.',
    keywords: ['international trade payment terms', 'TT vs LC vs DP risk', 'export payment methods comparison'],
    highlights: ['Covers T/T, Sight & Usance L/C, D/P, D/A, O/A, and escrow/cards', 'Scenario filters for new buyers, repeat accounts & sample orders', 'Practical PI bank-charge (OUR/SHA) and B/L release safeguards'],
    hasEnCalculator: false,
    faqs: [
      { question: 'What is the safest payment structure for a first-time overseas B2B buyer?', answer: '100% T/T in advance for small orders, or 30% T/T deposit + 70% balance cleared before Telex Release (or irrevocable sight L/C from a prime bank) for larger shipments.' },
    ],
  },
]
