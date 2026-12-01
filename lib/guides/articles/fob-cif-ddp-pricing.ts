// 名称: FOB / CIF / DDP 报价实操指南
// 描述: 外贸报价公式、Incoterms 费用边界对比表与报价避坑要点
// 路径: Globokit/lib/guides/articles/fob-cif-ddp-pricing.ts
// 作者: everettlabs
// 更新时间: 2026-12-01

import type { TradeGuide } from '../types'

export const fobCifDdpPricingGuide: TradeGuide = {
  slug: 'fob-cif-ddp-pricing',
  title: 'FOB / CIF / DDP 报价怎么算？完整公式、费用边界与避坑指南',
  shortTitle: 'FOB / CIF / DDP 报价实操',
  enTitle: 'FOB, CIF & DDP Export Pricing Guide',
  category: '报价与财务',
  summary: '系统拆解 EXW、FOB、CFR、CIF 与 DDP 报价公式、110% 投保加成保费换算与费用风险边界，避免漏算起运港杂费、目的港税费与收汇手续费。',
  seoTitle: 'FOB/CIF/DDP 报价怎么算？公式、对比表与避坑指南 | Globokit',
  seoDescription: '面向外贸业务员的 FOB、CIF、DDP 报价实操指南：附含退税 FOB 换算公式、CIF 110% 保险费公式、Incoterms 2020 费用对比表与在线计算工具。',
  keywords: ['FOB报价公式', 'CIF报价怎么算', 'DDP报价核算', 'Incoterms 2020', '外贸报价利润'],
  readingMinutes: 6,
  updatedAt: '2026-12-01',
  keyTakeaways: [
    'FOB 报价必须计入国内拖车、报关、起运港 THC/DOC 等装船前港杂费，不能直接用出厂价除以汇率。',
    'CIF 保险费不是直接乘以 CFR，必须按 CIF = (FOB + 运费) ÷ (1 − 投保加成 × 保险费率) 含保费倒推。',
    'DDP 到门报价必须先向目的国清关行核实 HS 税率、进口 VAT 与派送费，否则极易出现倒贴运费与关税。',
  ],
  toolSlugs: [
    'quote-calculator',
    'cargo-insurance-calculator',
    'incoterms',
    'freight-charge-audit',
  ],
  sections: [
    {
      id: 'core-formulas',
      title: '一、FOB / CFR / CIF / DDP 核心报价公式',
      paragraphs: [
        '外贸报价的本质是把采购成本、对应条款下卖方需承担的物流与单证费用、出口退税抵扣以及佣金/收款手续费折算到同一口径，再按目标销售利润率反推外币单价。',
      ],
      formulas: [
        {
          label: '有效采购成本（含出口退税抵扣）',
          expression: '实际成本 = 含税采购额 − [含税采购额 ÷ (1 + 增值税率) × 出口退税率] + 条款内费用',
          note: 'EXW 工厂交货不具备出口报关单证时，不可扣除出口退税。',
        },
        {
          label: '按目标销售利润率反推外币单价',
          expression: '外币单价 = 有效总成本 ÷ (1 − 佣金率 − 收款费率 − 目标利润率) ÷ 数量 ÷ 汇率',
          note: '用「1 − 利润率」而非「× (1 + 利润率)」可确保成交后的真实销售利润率达标。',
        },
        {
          label: 'FOB / CFR 换算 CIF（含 110% 投保加成）',
          expression: 'CIF = (FOB + 海运费) ÷ (1 − 1.1 × 保险总费率)',
          note: '国际惯例默认按 CIF 价值的 110% 投保（加成 10%），保险总费率 = 基本险费率 + 战争险附加费率。',
        },
      ],
    },
    {
      id: 'terms-comparison',
      title: '二、EXW / FOB / CIF / DAP / DDP 费用与风险对比表',
      paragraphs: [
        '报价前务必核对客户要求的贸易术语归属哪一段费用。很多新手在 CIF 报价中误以为风险到目的港才转移，实际按 Incoterms 2020，CIF 风险在装运港货上船时即转移给买方。',
      ],
      table: {
        title: '高频贸易术语卖方责任边界对比',
        headers: ['术语', '起运港拖车报关', '国际主运费', '货运保险', '目的港清关与关税', '风险转移点'],
        rows: [
          ['EXW', '买方', '买方', '买方', '买方', '卖方工厂/仓库交货'],
          ['FOB', '卖方', '买方', '买方', '买方', '装运港货物装上船'],
          ['CFR', '卖方', '卖方', '买方', '买方', '装运港货物装上船'],
          ['CIF', '卖方', '卖方', '卖方（最低险别）', '买方', '装运港货物装上船'],
          ['DAP', '卖方', '卖方', '按约定', '买方', '指定目的地准备卸货'],
          ['DDP', '卖方', '卖方', '按约定', '卖方（含税）', '指定目的地准备卸货'],
        ],
        caption: '依据 Incoterms 2020 规则整理，海运散货/整柜常用 FOB/CFR/CIF，多式联运或空运快递优先 FCA/CPT/CIP/DAP/DDP。',
      },
    },
    {
      id: 'pitfalls',
      title: '三、报价实操 4 个高频避坑点',
      paragraphs: [
        '同样的采购价，老业务员与新人的利润差距往往体现在隐性成本的预留上。发正式 PI 之前建议逐项核对：',
      ],
      bullets: [
        '指定货代高收港杂费：FOB 订单中客户指定货代常把海运费压低、转而在起运港高收 THC/文件费/进仓费，建议先用货代收费核对工具按同行价逐项比对。',
        '汇率留安全垫：结汇汇率建议比当日牌价下浮 0.05–0.10（或结合交期做汇率敏感性测算），避免出货回款时被汇率波动吞掉利润。',
        '报价单注明有效期：海运费与汇率每周波动，PI/报价单务必注明 Valid for 7/15 days 与装运港名称（如 FOB Ningbo）。',
        '小额订单摊薄固定费：单票报关费、文件费与银行电汇中转费属于固定支出，样品单或小单必须单独摊入单价或列为固定杂费。',
      ],
    },
  ],
  faqs: [
    {
      question: 'FOB 报价时买方指定货代收的起运港费用太高怎么办？',
      answer: '在接单前可要求客户或指定货代提前提供书面的 Local Charges 报价表，并与市场同行价对比；若明显虚高，可在确认订单前把超额部分计入 FOB 单价，或与客户协商改由卖方订舱走 CIF/CFR。',
    },
    {
      question: 'CIF 报价下货物在海上受损，卖方要赔付吗？',
      answer: '不需要由卖方直接赔付。CIF 风险在装运港装上船时已转移给买方，卖方履行的是代为投保并交付有效保单的义务，发生海损后由买方凭保单直接向保险公司索赔。',
    },
    {
      question: 'DDP 报价为什么比 CIF 风险大很多？',
      answer: 'DDP 要求卖方承担目的国进口清关、关税、进口增值税及查验滞港风险。若卖方在目的国没有合规进口商资质或未提前锁定双清包税专线，极易产生不可控的滞港费和补税。',
    },
  ],
}
