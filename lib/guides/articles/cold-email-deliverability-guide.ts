// 名称: 外贸开发信送达率与认证实战指南
// 描述: 系统梳理外贸开发信 SPF/DKIM/DMARC 域名认证、发信预热节奏、垃圾词避坑与节假日触达策略
// 路径: Globokit/lib/guides/articles/cold-email-deliverability-guide.ts
// 作者: everettlabs
// 更新时间: 2026-12-25

import type { TradeGuide } from '../types'

export const coldEmailDeliverabilityGuide: TradeGuide = {
  slug: 'cold-email-deliverability-guide',
  title: '外贸开发信送达率与 SPF / DKIM / DMARC 实战指南',
  shortTitle: '开发信送达率与认证指南',
  enTitle: 'B2B Cold Email Deliverability & SPF/DKIM/DMARC Guide',
  category: '客户开发与沟通',
  summary: '拆解外贸开发信进垃圾箱的三大根因：域名认证缺失、发信节奏过猛与正文触发垃圾词，提供 SPF/DKIM/DMARC 配置对照表、副域名预热节奏与发送前自检清单。',
  seoTitle: '外贸开发信送达率优化指南 - SPF/DKIM/DMARC 配置与防进垃圾箱清单 | Globokit',
  seoDescription: '外贸业务员开发信防进垃圾箱实战手册：SPF、DKIM、DMARC 记录配置要点、新域名 4 周预热节奏表、高危垃圾触发词避坑清单与在线垃圾词自检工具。',
  keywords: ['外贸开发信送达率', 'SPF DKIM DMARC', '开发信进垃圾箱', '外贸副域名预热', '垃圾词检测'],
  readingMinutes: 6,
  updatedAt: '2026-12-25',
  keyTakeaways: [
    '主域名用于官网与成交客户沟通，大规模开发信务必使用独立副域名（如 brand-global.com），隔离域名声誉风险。',
    'Google Workspace 与 Microsoft 365 对外发邮件强校验 SPF + DKIM + DMARC 三件套，缺一不可；发送前建议用 MXToolbox 与 Mail-Tester 验证。',
    '首次开发信尽量纯文本为主：控制在 80–160 词、0–1 个官网主链接、禁用 bit.ly 短链与伪造 RE: 前缀，发送前先跑站内垃圾词自检器。',
  ],
  toolSlugs: [
    'email-spam-checker',
    'email-phrase-library',
    'email-signature-generator',
    'trade-content-calendar',
  ],
  sections: [
    {
      id: 'dns-authentication',
      title: '一、发信域名三大认证（SPF / DKIM / DMARC）配置对照',
      paragraphs: [
        '外贸开发信进垃圾箱，超过一半并非内容本身，而是发信域名在 DNS 层缺少身份背书。收件方邮箱服务器（Gmail / Outlook / 企业 Exchange）会优先核验以下三项 TXT 记录：',
      ],
      table: {
        title: '外贸发信域名 DNS 认证核心配置表',
        headers: ['认证协议', '核心作用', '推荐配置策略', '常见踩坑点'],
        rows: [
          ['SPF', '声明允许替本域名发信的服务器 IP/服务商', '合并为单条 v=spf1 记录，结尾用 ~all 或 -all', '同一域名配了两条 SPF 记录导致全部失效'],
          ['DKIM', '给邮件加数字签名，证明传输途中未被篡改', '开启 2048-bit 密钥并在 DNS 添加对应 selector 记录', '换了发信服务商却忘记同步更新 DKIM 密钥'],
          ['DMARC', '告诉收件服务器验证失败时的处置与回执', '初期用 p=none 观察报告，稳定后升级 p=quarantine', '完全不配 DMARC，触发 Gmail/Yahoo 批量发信拦截'],
        ],
      },
    },
    {
      id: 'domain-warmup',
      title: '二、新注册副域名 4 周发信预热节奏',
      paragraphs: [
        '新买的外贸副域名如果第一天就群发 200 封开发信，极易在 48 小时内被直接拉入黑名单。建议按单邮箱 4 周阶梯式爬坡，并保持硬退信率低于 2%：',
      ],
      table: {
        title: '单邮箱发信量 4 周阶梯预热参考',
        headers: ['阶段', '每日外发上限', '核心动作', '关键健康阈值'],
        rows: [
          ['第 1 周', '5–15 封/天', '先向内部/熟客邮箱互发并手动回复，建立正向互动', '硬退信率 < 1%，0 投诉'],
          ['第 2 周', '20–35 封/天', '小批量发送高精准线索，逐条校验邮箱有效性', '打开率稳定，退信率 < 2%'],
          ['第 3 周', '40–60 封/天', '加入 1–2 轮轻量跟进，观察是否出现退信告警', 'MXToolbox 黑名单 0 命中'],
          ['第 4 周起', '60–80 封/天', '单邮箱封顶不贪多，如需放量优先增加副域名与邮箱数', '垃圾投诉率 < 0.1%'],
        ],
      },
    },
    {
      id: 'content-hygiene',
      title: '三、开发信正文与发送时机避坑清单',
      paragraphs: [
        '通过 DNS 认证只是拿到入场券，正文触发反垃圾内容规则或踩中客户大假，同样会导致零回复：',
      ],
      bullets: [
        '避开高危促销与金融触发词（如 100% Free、Urgent、Wire Transfer、Act Now、Dear Friend），发送前使用站内「外贸开发信垃圾词自检器」跑一遍。',
        '首次开发信不要附带大体积 PDF 目录或插入多张外链图片，也不要使用 bit.ly / tinyurl 等公共短链，先用简短文字拿到客户兴趣再发资料。',
        '避开目标市场法定大假与周末推送：结合「外贸营销内容日历生成器」提前 10–14 天预热，发信时间对齐客户当地时间周二至周四上午 9:00–11:00。',
      ],
    },
  ],
  faqs: [
    {
      question: '为什么明明用的是收费企业邮箱，开发信还是进客户垃圾箱？',
      answer: '收费企业邮箱仅提供发信通道，仍需手动在域名 DNS 补齐 SPF/DKIM/DMARC，并控制单日发信量、清洗无效死邮与去除高危垃圾词，三者缺一都会影响进箱率。',
    },
    {
      question: '开发信第一封可以放 HTML 邮件签名和公司官网链接吗？',
      answer: '可以放简洁的纯表格 HTML 签名和 1 个与发信域名一致的官网主链接，但应避免堆叠 3 个以上外链、多个社交媒体图标外链或追踪短链。',
    },
    {
      question: '如何判断自己的发信域名或 IP 已经被拉黑？',
      answer: '可前往站内「业务资源 → 邮件与安全检测」使用 MXToolbox 查询黑名单与 DNS 解析，再用 Mail-Tester 发送测试邮件查看综合送达率评分与扣分项。',
    },
  ],
}
