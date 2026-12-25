// 名称: 外贸国际收款方式成本与风险对比指南
// 描述: 对比 T/T 电汇、信用证 L/C、托收 D/P·D/A 与第三方跨境收款渠道的手续费、汇损、资金占用与风控策略
// 路径: Globokit/lib/guides/articles/international-payment-methods-comparison.ts
// 作者: everettlabs
// 更新时间: 2026-12-25

import type { TradeGuide } from '../types'

export const internationalPaymentMethodsComparisonGuide: TradeGuide = {
  slug: 'international-payment-methods-comparison',
  title: '外贸国际收款方式（T/T、L/C、D/P、第三方渠道）成本与风险对比指南',
  shortTitle: '国际收款方式成本与风险指南',
  enTitle: 'International Trade Payment Methods Cost & Risk Comparison Guide',
  category: '单证与收款',
  summary: '从收款手续费、中转行扣费、汇损与资金占用四个维度，系统对比电汇 T/T、信用证 L/C、托收 D/P·D/A 与第三方跨境收款账户，并给出新老客户与不同金额订单的组合策略。',
  seoTitle: '外贸国际收款方式对比指南 - T/T、L/C、D/P 与第三方渠道成本风控 | Globokit',
  seoDescription: '外贸老板与业务员必读收款决策手册：T/T 电汇、L/C 信用证、D/P 托收与第三方收款手续费及风险对比表、资金占用成本公式与在线收款渠道测算工具。',
  keywords: ['外贸收款方式对比', 'T/T电汇手续费', '信用证L/C成本', 'D/P托收风险', '外贸跨境收款'],
  readingMinutes: 6,
  updatedAt: '2026-12-25',
  keyTakeaways: [
    '同样一笔 5 万美元订单，不同收款渠道的显性银行费 + 隐性汇损 + 账期资金占用差异可达 1.5%–4%，报价前务必提前计入总成本。',
    '电汇 T/T 的费用承担方（OUR / SHA / BEN）必须在 PI 写明：默认 SHA 常被中转行扣掉 20–50 美元导致货款短收。',
    '新客户优先采用 30% T/T 定金 + 70% 见提单副本或不可撤销即期 L/C；D/A 与 O/A 赊销在没有中信保兜底前切勿轻易放给陌生买家。',
  ],
  toolSlugs: [
    'remittance-cost-calculator',
    'payment-risk-guide',
    'payment-terms-calculator',
    'lc-discount-calculator',
  ],
  sections: [
    {
      id: 'methods-matrix',
      title: '一、主流外贸收款方式核心维度对比表',
      paragraphs: [
        '没有绝对「最好」的收款方式，只有与订单金额、客户信用等级和目标市场习惯最匹配的组合。以下是外贸实战中最常用的五类方式对比：',
      ],
      table: {
        title: '外贸五大收款方式成本与风险全景对照',
        headers: ['收款方式', '卖方风险', '综合费用特征', '到账与资金占用', '典型适用场景'],
        rows: [
          ['100% 前 T/T', '极低', '每笔电报费+中转行费约 $25–$60', '发货前收齐，0 账期占用', '样品单、小额首单、定制高风险品'],
          ['30% 定金 + 70% 见提单副本 T/T', '中低', '分两笔入账，注意约定 OUR 减少中转行扣费', '尾款随船期回笼，资金效率高', '常规 B2B 新老客户最主流方案'],
          ['不可撤销即期 L/C', '低（前提单证相符）', '通知费+审单费+不符点费，综合约 $300–$800+', '交单后 5–10 个工作日回款', '5 万美元以上大单、孟加拉/中东/南美市场'],
          ['付款交单 D/P（即期）', '中高', '托收行费较低（约 0.1%–0.15%）', '货到港后客户付款赎单，拒付风险高', '仅限长期合作且目的港政策可控的老客户'],
          ['第三方跨境收款（如本地收款户）', '低（配合先款后货）', '入账通常免中转费，提现结汇费约 0.3%–1%', '本地清算 1–2 工作日到账', '中小额订单、样品费、欧美本地转账买家'],
        ],
      },
    },
    {
      id: 'hidden-cost-formula',
      title: '二、别忽略隐性汇损与账期资金占用成本',
      paragraphs: [
        '很多业务员报价时只减了 30 美元银行入账费，却忽略了结汇点差和远期账期的资金成本。实际净到手金额应按以下公式核算：',
      ],
      formulas: [
        {
          label: '实际到手净额',
          expression: '实际到手金额 = 订单金额 - 银行/渠道显性手续费 - 结汇汇损 - 账期资金占用成本',
          note: '可用站内「国际收款渠道费用对比」一键测算各渠道实际到手人民币净额。',
        },
        {
          label: '账期资金占用成本',
          expression: '资金占用成本 = 尾款金额 × 年化资金利率 × (回款天数 / 365)',
          note: '例如 10 万美元尾款给 60 天账期，按 6% 年化成本测算，隐性资金成本约 986 美元（约占货值 1%）。',
        },
      ],
    },
    {
      id: 'negotiation-tips',
      title: '三、与海外买家谈付款条款的实用防坑要点',
      paragraphs: [
        '在商务谈判阶段把规则写进 PI 与合同，能避免绝大多数事后扯皮：',
      ],
      bullets: [
        'T/T 小单防短收：在 PI 银行信息栏明确写明「All bank charges outside China (including intermediary bank fees) shall be borne by the Buyer (OUR)」。',
        '小额订单巧用本地收款：5,000 美元以下订单若走传统 SWIFT 电汇，两笔中转费就可能吃掉 100 美元；改用支持本地清算（ACH / SEPA）的合规跨境收款渠道往往更省钱更快。',
        '信用证严控软条款与不符点：开证前要求先审草稿，确认可做到「单单一致、单证一致」，并将每个不符点动辄 80–150 美元的扣费风险纳入报价预留。',
      ],
    },
  ],
  faqs: [
    {
      question: '客户坚持只做 D/P，不肯付 T/T 定金怎么办？',
      answer: '新客户强烈不建议做 100% D/P。可以折中提出「20%–30% 前 T/T 定金 + 70%–80% D/P at sight」——定金至少要能覆盖往返海运费与滞港退运成本，防止客户弃货。',
    },
    {
      question: '为什么 T/T 客户明明按发票全额汇款，我们入账却少了 35 美元？',
      answer: '因为汇款指令默认选了 SHA（共同承担），款项经过 1–2 家美元清算中转行时被自动扣除了中转手续费。可在下次 PI 注明 OUR，或大额订单提前在报价中预留 $30–$50 银行缓冲费。',
    },
    {
      question: '远期信用证（如 L/C 60 Days）应该在报价里加多少点？',
      answer: '除了固定银行通知与审单费外，还需按「贴现率 × 远期天数 / 360」加上融资贴现成本与汇率波动缓冲，建议直接用站内「信用证远期贴现计算器」精准测算后再反推报价。',
    },
  ],
}
