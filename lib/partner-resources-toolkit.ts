// 名称: 外贸实用工具与调研类资源清单
// 描述: 维护邮件与安全检测、市场与竞品调研、以图搜图与找货，以及常用外贸效率工具
// 路径: Globokit/lib/partner-resources-toolkit.ts
// 作者: everettlabs
// 更新时间: 2026-12-21

import type { PartnerResource } from './partner-resources'

export const TOOLKIT_PARTNER_RESOURCES: PartnerResource[] = [
  {
    id: 'mxtoolbox',
    name: 'MXToolbox',
    type: '邮件与安全检测',
    href: 'https://mxtoolbox.com/',
    description: '查询发信域名与 IP 是否被列入黑名单，并一键诊断 SPF、DKIM、DMARC 与 MX 解析配置。',
    bestFor: ['黑名单查询', 'SPF/DMARC', '退信排查'],
    badge: '必备',
  },
  {
    id: 'mail-tester',
    name: 'Mail-Tester',
    type: '邮件与安全检测',
    href: 'https://www.mail-tester.com/',
    description: '发送外贸开发信前检测邮件垃圾评分、正文结构与认证配置，提前规避进垃圾箱风险。',
    bestFor: ['开发信体检', '垃圾评分', '送达率优化'],
    badge: '常用',
  },
  {
    id: 'virustotal',
    name: 'VirusTotal',
    type: '邮件与安全检测',
    href: 'https://www.virustotal.com/gui/home/search',
    description: '使用多引擎在线检测独立站域名、发信 IP 或陌生询盘附件是否被杀毒与安全厂商标红。',
    bestFor: ['域名安全', 'IP 声誉', '附件查毒'],
  },
  {
    id: 'google-trends',
    name: 'Google Trends',
    type: '市场与竞品调研',
    href: 'https://trends.google.com/',
    description: '免费追踪全球与细分国家的产品搜索热度与季节波动，辅助选品与推广排期判断。',
    bestFor: ['热度趋势', '季节选品', '区域对比'],
    badge: '免费',
  },
  {
    id: 'google-alerts',
    name: 'Google Alerts',
    type: '市场与竞品调研',
    href: 'https://www.google.com/alerts',
    description: '设定行业词、品牌名或竞品关键词，自动通过邮件推送最新海外新闻与公开动态。',
    bestFor: ['竞品监控', '行业动态', '品牌提醒'],
    badge: '免费',
  },
  {
    id: 'answerthepublic',
    name: 'AnswerThePublic',
    type: '市场与竞品调研',
    href: 'https://answerthepublic.com/',
    description: '聚合海外买家围绕核心产品词提出的高频疑问，适合外贸独立站博客、FAQ 与开发信选题。',
    bestFor: ['买家痛点', '内容选题', '长尾词挖掘'],
  },
  {
    id: 'statista',
    name: 'Statista',
    type: '市场与竞品调研',
    href: 'https://www.statista.com/',
    description: '全球行业统计数据与市场研究报告平台，适合制作目标市场分析、客户方案与行业背书。',
    bestFor: ['行业数据', '市场报告', '方案背书'],
  },
  {
    id: 'google-lens',
    name: 'Google 识图 / Lens',
    type: '以图搜图与找货',
    href: 'https://images.google.com/',
    description: '上传客户产品图片快速反查海外同款、竞品独立站、电商售价与品牌归属。',
    bestFor: ['找产品同款', '海外竞品溯源', '价格参考'],
    badge: '首选',
  },
  {
    id: 'tineye',
    name: 'TinEye',
    type: '以图搜图与找货',
    href: 'https://tineye.com/',
    description: '专业反向图片搜索引擎，擅长精确匹配原图出处、最早发布时间与图片被盗用记录。',
    bestFor: ['原图溯源', '版权核查', '精确匹配'],
  },
  {
    id: 'yandex-images',
    name: 'Yandex Images',
    type: '以图搜图与找货',
    href: 'https://yandex.com/images/',
    description: '视觉相似商品检索表现突出，适合在 Google 识图无结果时补搜东欧及小众产品同款。',
    bestFor: ['相似商品', '俄语东欧市场', '补搜同款'],
  },
  {
    id: 'bing-visual-search',
    name: 'Bing Visual Search',
    type: '以图搜图与找货',
    href: 'https://www.bing.com/visualsearch',
    description: '支持框选图片局部细节进行视觉搜索，国内网络环境通常可直接访问。',
    bestFor: ['局部框选搜图', '直连可用', '产品识别'],
  },
  {
    id: 'canva',
    name: 'Canva',
    type: 'AI 工具',
    href: 'https://www.canva.com/',
    description: '在线平面设计与模板工具，适合快速制作外贸产品画册、社媒配图与报价单封面。',
    bestFor: ['产品画册', '社媒配图', '模板设计'],
  },
]
