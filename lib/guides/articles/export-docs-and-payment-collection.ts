// 名称: 出货单证三件套与逾期催款实操指南
// 描述: 商业发票 CI、装箱单 PL、外箱唛头一致性核对规范与四档逾期催款节奏策略
// 路径: Globokit/lib/guides/articles/export-docs-and-payment-collection.ts
// 作者: everettlabs
// 更新时间: 2026-12-01

import type { TradeGuide } from '../types'

export const exportDocsAndPaymentCollectionGuide: TradeGuide = {
  slug: 'export-docs-and-payment-collection',
  title: '外贸出货单证三件套（CI / PL / 唛头）与逾期催款实操指南',
  shortTitle: '出货单证与逾期催款指南',
  enTitle: 'Export Documents (CI/PL/Marks) & Payment Collection Guide',
  category: '单证与收款',
  summary: '梳理商业发票、装箱单与外箱唛头三大单证的跨单一致性核对表，以及尾款逾期 1–30 天四档渐进式英文催款节奏，兼顾回款效率与客户关系。',
  seoTitle: '外贸出货单证（CI/PL/唛头）核对与逾期催款节奏实操指南 | Globokit',
  seoDescription: '外贸跟单与催收实操手册：商业发票 CI、装箱单 PL 与外箱唛头一致性对照表、逾期 4 档催款语气策略表与在线单证/催款生成工具。',
  keywords: ['商业发票CI', '装箱单PL', '外贸唛头规范', '外贸催款邮件', '尾款逾期催收'],
  readingMinutes: 5,
  updatedAt: '2026-12-01',
  keyTakeaways: [
    'CI、PL、提单与外箱唛头必须做到「四单一致」：买卖双方抬头、发票号、品名、总箱数、毛净重与唛头逐字对齐。',
    '首次在站内单证工具保存贵司默认抬头后，可在发票、装箱单与唛头三个工具间一键复用，避免反复手打拼错。',
    '客户尾款逾期切忌第一封信就发最后通牒，按逾期天数分四档升级沟通既保回款又不伤正常合作关系。',
  ],
  toolSlugs: [
    'invoice-generator',
    'packing-list-generator',
    'shipping-mark-generator',
    'payment-reminder-generator',
  ],
  sections: [
    {
      id: 'docs-alignment',
      title: '一、出货单证三件套（CI / PL / 唛头）跨单核对表',
      paragraphs: [
        '报关、目的港清关与银行结汇对单据一致性要求极高。哪怕箱单比发票多出 1 箱、或毛重小于净重，都可能引起海关查验扣货或客户借故拖延尾款。',
      ],
      table: {
        title: 'CI / PL / 唛头核心字段一致性核对',
        headers: ['核对要素', '商业发票 (CI)', '装箱单 (PL)', '外箱唛头 (Shipping Mark)'],
        rows: [
          ['买卖双方抬头', '完整公司英文名、地址与联系方式', '发货人/收货人与 CI 完全一致', '主唛通常用收货人缩写/代号'],
          ['单据编号/日期', 'Invoice No. 与签发日期（不晚于提单日）', '引用同一 Invoice No. 与日期', '标注对应 PO / 订单号'],
          ['货物与数量', '品名、数量、单价、总价与英文大写金额', '不显示价格，列明箱数、每箱数与总件数', '标注总箱数与区间/逐箱号'],
          ['重量与体积', '通常不强制列明', '必填单箱/总毛重(G.W.)、净重(N.W.)、总 CBM', '重箱/指定要求时印 G.W. 与外箱尺寸'],
          ['起运港/目的港', '与提单及合同条款一致', '与 CI / 提单完全一致', '明确标注目的港或 FBA 仓号'],
        ],
      },
    },
    {
      id: 'collection-rhythm',
      title: '二、尾款逾期四档催款节奏与升级策略',
      paragraphs: [
        'T/T 见提单副本付尾款或 OA 账期客户逾期时，很多业务员要么不好意思开口一拖再拖，要么一上来语气强硬吓跑老客户。建议按逾期天数执行标准化四档节奏：',
      ],
      table: {
        title: '外贸尾款逾期四档催收节奏表',
        headers: ['逾期阶段', '推荐语气', '核心沟通目标', '配套附件与动作'],
        rows: [
          ['逾期 1–3 天', '友好提醒（Friendly Reminder）', '排除漏看账单、节假日或财务排期延误', '附 CI + 银行水单指引，礼貌确认预计打款日'],
          ['逾期 4–10 天', '首次正式催款（First Follow-up）', '锁定明确付款日期，要求提供银行水单（MT103）', '邮件抄送客户财务 + 电话/WhatsApp 同步确认'],
          ['逾期 11–21 天', '二次严肃催款（Firm Escalation）', '提示暂停后续排产/发货或滞港风险，施加商业压力', '抄送双方主管，明确最后宽限期（如 3 个工作日）'],
          ['逾期 22 天以上', '最后通牒（Final Notice）', '书面固定违约事实，启动中信保报损或法务/退运预案', '核对中信保报损时限，停止一切赊销放货'],
        ],
      },
    },
    {
      id: 'practical-checklist',
      title: '三、单证与回款风控实操清单',
      paragraphs: [
        '把风险挡在放单之前，比事后跨国追债有效十倍：',
      ],
      bullets: [
        '见提单副本付尾款（Balance against B/L copy）：务必确认收妥全额到账（而非仅看水单截图）后再寄正本提单或做电放（Telex Release）。',
        '单证打印前做两项交叉检查：装箱单总件数 = 发票总件数；每一行毛重 G.W. 严格大于净重 N.W.。',
        '保留完整书面证据链：PI、签章合同、提单、催款邮件往来与客户确认付款的回复邮件统一归档，一旦涉及中信保理赔或仲裁可直接作为证据。',
      ],
    },
  ],
  faqs: [
    {
      question: '形式发票（PI）和商业发票（CI）最核心的区别是什么？',
      answer: 'PI（Proforma Invoice）在成交前签发，用于确认报价、安排预付款或申请开立信用证；CI（Commercial Invoice）在货物装运后签发，是出口报关、目的港清关缴税与正式收汇的法定单据。',
    },
    {
      question: '客户发了银行付款水单截图，可以立刻安排电放提单吗？',
      answer: '对于新客户或高风险地区绝对不要仅凭截图电放！水单可以伪造或在未清算前撤回，务必等我方收款银行确认资金正式入账后再通知货代电放。',
    },
    {
      question: '外箱唛头一定要印 MADE IN CHINA 吗？',
      answer: '出口美国、欧盟、加拿大等绝大多数市场，海关均强制要求外箱及商品本体清晰标注原产国（MADE IN CHINA），未标注可能面临目的港扣关、贴标罚款甚至退运。',
    },
  ],
}
