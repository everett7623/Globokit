// 名称: 外贸开发信垃圾词与送达率自检算法
// 描述: 纯前端检测英文外贸开发信中的垃圾邮件触发词、主题规范、全大写比例、链接密度与伪造前缀，输出风险评分与改写建议
// 路径: Globokit/lib/tools/email-spam-checker.ts
// 作者: everettlabs
// 更新时间: 2026-12-25

export type SpamCategory = '促销夸大' | '金融敏感' | '群发痕迹' | '可疑诱导'
export type RiskLevel = 'safe' | 'caution' | 'high-risk'
export type IssueSeverity = 'high' | 'medium' | 'low'

export interface SpamCheckInput {
  subject: string
  body: string
}

export interface SpamWordMatch {
  phrase: string
  category: SpamCategory
  count: number
  penalty: number
  suggestion: string
}

export interface SpamIssue {
  id: string
  dimension: string
  severity: IssueSeverity
  message: string
  suggestion: string
  penalty: number
}

export interface SpamMetrics {
  subjectLength: number
  bodyWords: number
  uppercaseRatio: number
  exclamationCount: number
  linkCount: number
  shortLinkCount: number
}

export interface SpamCheckResult {
  score: number
  level: RiskLevel
  label: string
  matches: SpamWordMatch[]
  issues: SpamIssue[]
  metrics: SpamMetrics
  summaryText: string
}

interface SpamRule {
  phrase: string
  category: SpamCategory
  weight: number
  suggestion: string
}

const SPAM_RULES: SpamRule[] = [
  { phrase: '100% free', category: '促销夸大', weight: 10, suggestion: '改用具体样品政策，如 "complimentary sample"' },
  { phrase: 'act now', category: '促销夸大', weight: 8, suggestion: '改用温和时间窗口，如 "let me know if this week works"' },
  { phrase: 'limited time', category: '促销夸大', weight: 7, suggestion: '改写为具体报价有效期，如 "valid until Friday"' },
  { phrase: 'best price', category: '促销夸大', weight: 6, suggestion: '用具体成本优势替代，如 "factory-direct quote"' },
  { phrase: 'guaranteed', category: '促销夸大', weight: 6, suggestion: '改用可验证承诺，如 "12-month warranty"' },
  { phrase: 'risk-free', category: '促销夸大', weight: 8, suggestion: '删除夸张修辞，改为说明退换/验货机制' },
  { phrase: 'lowest price', category: '促销夸大', weight: 7, suggestion: '改为说明阶梯报价或交期优势' },
  { phrase: 'urgent', category: '促销夸大', weight: 7, suggestion: '首次开发信避免使用 Urgent，易触发垃圾过滤' },
  { phrase: 'free quote', category: '促销夸大', weight: 5, suggestion: '改为 "share a tailored quotation"' },
  { phrase: 'big discount', category: '促销夸大', weight: 7, suggestion: '改为具体的 MOQ 阶梯价说明' },
  { phrase: 'wire transfer', category: '金融敏感', weight: 8, suggestion: '首次开发信避免直接提电汇/账户信息' },
  { phrase: 'cash bonus', category: '金融敏感', weight: 10, suggestion: '删除高危金融促销词' },
  { phrase: 'no hidden costs', category: '金融敏感', weight: 6, suggestion: '改为 "transparent FOB/CIF breakdown"' },
  { phrase: 'credit card', category: '金融敏感', weight: 7, suggestion: '首次开发信不建议提及信用卡付款' },
  { phrase: 'make money', category: '金融敏感', weight: 10, suggestion: '改为说明产品毛利空间或复购表现' },
  { phrase: 'dear friend', category: '群发痕迹', weight: 9, suggestion: '改为收件人真实姓名或职位，如 "Hi Sarah"' },
  { phrase: 'dear sir/madam', category: '群发痕迹', weight: 5, suggestion: '尽量定位采购负责人姓名或公司名' },
  { phrase: 'dear sir or madam', category: '群发痕迹', weight: 5, suggestion: '尽量定位采购负责人姓名或公司名' },
  { phrase: 'bulk email', category: '群发痕迹', weight: 10, suggestion: '删除群发字眼，强调一对一沟通' },
  { phrase: 'click here', category: '可疑诱导', weight: 8, suggestion: '用自然语义短语替代，如 "view the spec sheet"' },
  { phrase: 'open attachment', category: '可疑诱导', weight: 7, suggestion: '首次开发信建议先征求许可再发附件' },
  { phrase: 'download now', category: '可疑诱导', weight: 8, suggestion: '改为询问客户是否需要产品目录' },
  { phrase: 'congratulations', category: '可疑诱导', weight: 8, suggestion: '删除中奖式话术，保持 B2B 商务克制语气' },
  { phrase: 'winner', category: '可疑诱导', weight: 9, suggestion: '删除中奖类高危词汇' },
]

const SHORT_LINK_DOMAINS = /(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|rb\.gy|cutt\.ly)\/\S+/gi
const URL_PATTERN = /https?:\/\/[^\s<>"']+/gi

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function countWords(text: string): number {
  const tokens = text.trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g)
  return tokens ? tokens.length : 0
}

function calculateUppercaseRatio(text: string): number {
  const letters = text.match(/[A-Za-z]/g)
  if (!letters || letters.length === 0) return 0
  const upper = letters.filter((char) => char >= 'A' && char <= 'Z').length
  return Math.round((upper / letters.length) * 1000) / 10
}

export function analyzeColdEmail(input: SpamCheckInput): SpamCheckResult {
  const subject = input.subject.trim()
  const body = input.body.trim()
  if (!subject && !body) {
    throw new Error('请至少输入邮件主题或正文内容后再检测')
  }

  const combined = `${subject}\n${body}`
  const matches: SpamWordMatch[] = []
  let totalPenalty = 0

  for (const rule of SPAM_RULES) {
    const regex = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(rule.phrase)}(?![A-Za-z0-9])`, 'gi')
    const found = combined.match(regex)
    if (found && found.length > 0) {
      const penalty = Math.min(rule.weight * found.length, rule.weight + 6)
      totalPenalty += penalty
      matches.push({
        phrase: rule.phrase,
        category: rule.category,
        count: found.length,
        penalty,
        suggestion: rule.suggestion,
      })
    }
  }

  const subjectLength = subject.length
  const bodyWords = countWords(body)
  const uppercaseRatio = calculateUppercaseRatio(combined)
  const exclamationCount = (combined.match(/!/g) ?? []).length
  const urls = body.match(URL_PATTERN) ?? []
  const linkCount = urls.length
  const shortLinkCount = (combined.match(SHORT_LINK_DOMAINS) ?? []).length

  const issues: SpamIssue[] = []
  const addIssue = (issue: SpamIssue) => {
    issues.push(issue)
    totalPenalty += issue.penalty
  }

  if (!subject) {
    addIssue({
      id: 'missing-subject',
      dimension: '邮件主题',
      severity: 'high',
      message: '缺少邮件主题，极易被收件服务器直接归入垃圾箱。',
      suggestion: '补充 20–55 字符的具体业务主题，包含产品品类或对方公司名。',
      penalty: 18,
    })
  } else {
    if (/^(?:re|fwd?)\s*:/i.test(subject)) {
      addIssue({
        id: 'fake-reply-prefix',
        dimension: '邮件主题',
        severity: 'high',
        message: '主题包含疑似伪造回复/转发前缀（RE: / FWD:），易触发反垃圾惩罚与客户反感。',
        suggestion: '首次开发信去掉 RE:/FWD:，直接写明合作切入点。',
        penalty: 12,
      })
    }
    if (subjectLength > 65) {
      addIssue({
        id: 'long-subject',
        dimension: '邮件主题',
        severity: 'low',
        message: `主题长度 ${subjectLength} 字符偏长，移动端收件箱容易被截断。`,
        suggestion: '控制在 30–55 字符以内，把核心卖点放在前 5 个词。',
        penalty: 4,
      })
    }
    if (calculateUppercaseRatio(subject) > 40 && subjectLength >= 8) {
      addIssue({
        id: 'subject-all-caps',
        dimension: '邮件主题',
        severity: 'medium',
        message: '主题中大写字母占比超过 40%，属于典型的垃圾邮件叫卖特征。',
        suggestion: '改用正常句首大写（Sentence case），仅品牌或型号缩写用全大写。',
        penalty: 9,
      })
    }
  }

  if (uppercaseRatio > 25 && bodyWords >= 10) {
    addIssue({
      id: 'body-uppercase-high',
      dimension: '大小写格式',
      severity: 'medium',
      message: `全文大写字母占比达 ${uppercaseRatio}%，高于正常商务邮件水平。`,
      suggestion: '取消整句全大写强调，改用短段落或要点列表突出重点。',
      penalty: 8,
    })
  }

  if (exclamationCount >= 3) {
    addIssue({
      id: 'too-many-exclamations',
      dimension: '标点密度',
      severity: 'medium',
      message: `共出现 ${exclamationCount} 个感叹号，过度营销语气会提高垃圾评分。`,
      suggestion: '全篇感叹号控制在 0–1 个，以客观克制的 B2B 句号陈述为主。',
      penalty: 7,
    })
  }

  if (shortLinkCount > 0) {
    addIssue({
      id: 'short-links',
      dimension: '链接安全',
      severity: 'high',
      message: `检测到 ${shortLinkCount} 个公共短链接（如 bit.ly/tinyurl），属于企业邮箱重点拦截对象。`,
      suggestion: '替换为发信域名一致的品牌官网链接，且首次开发信尽量少放链接。',
      penalty: 14,
    })
  }

  if (linkCount > 2) {
    addIssue({
      id: 'too-many-links',
      dimension: '链接密度',
      severity: 'medium',
      message: `正文包含 ${linkCount} 个外部链接，首次开发信链接过多会显著拉低收件箱直达率。`,
      suggestion: '首次触达建议保留 0–1 个官网主链接，回复后再发产品目录或报价页。',
      penalty: 8,
    })
  }

  if (body && bodyWords > 260) {
    addIssue({
      id: 'body-too-long',
      dimension: '正文长度',
      severity: 'low',
      message: `正文约 ${bodyWords} 词，首次外贸开发信篇幅偏长，容易降低打开后的回复意愿。`,
      suggestion: '精简至 80–160 词：1 句破冰 + 2 句差异化价值 + 1 个低摩擦提问。',
      penalty: 4,
    })
  }

  const score = Math.max(0, Math.min(100, 100 - totalPenalty))
  const level: RiskLevel = score >= 80 ? 'safe' : score >= 55 ? 'caution' : 'high-risk'
  const label =
    level === 'safe'
      ? '送达率良好（低风险）'
      : level === 'caution'
        ? '存在进垃圾箱风险（建议优化）'
        : '高危垃圾邮件特征（强烈建议改写）'

  const summaryLines = [
    `【外贸开发信送达率自检报告】`,
    `综合评分：${score}/100（${label}）`,
    `基础指标：主题 ${subjectLength} 字符｜正文 ${bodyWords} 词｜大写占比 ${uppercaseRatio}%｜感叹号 ${exclamationCount} 个｜链接 ${linkCount} 个`,
    `命中垃圾触发词：${matches.length > 0 ? matches.map((m) => `${m.phrase}(${m.category})`).join('、') : '无'}`,
    `结构问题：${issues.length > 0 ? issues.map((i) => `[${i.dimension}] ${i.message}`).join('；') : '无'}`,
  ]

  return {
    score,
    level,
    label,
    matches: matches.sort((a, b) => b.penalty - a.penalty),
    issues,
    metrics: { subjectLength, bodyWords, uppercaseRatio, exclamationCount, linkCount, shortLinkCount },
    summaryText: summaryLines.join('\n'),
  }
}

export const SAMPLE_RISKY_EMAIL: SpamCheckInput = {
  subject: 'RE: URGENT!! 100% FREE QUOTE & BEST PRICE FOR YOU!!!',
  body: `Dear Friend,

Act now for a LIMITED TIME big discount! We offer the lowest price guaranteed with no hidden costs.
Click here to check our catalog: https://bit.ly/demo-catalog
Also visit https://example.com/a and https://example.com/b and https://example.com/c
Please open attachment and send wire transfer today!!`,
}

export const SAMPLE_CLEAN_EMAIL: SpamCheckInput = {
  subject: 'Custom CNC aluminum enclosures for Nordic Robotics',
  body: `Hi Erik,

Saw your team recently launched the Mark IV inspection unit. We supply anodized CNC aluminum enclosures for two industrial robotics manufacturers in Germany, holding +/-0.02mm tolerances with 12-day prototype lead times.

Would it be helpful if I send over two similar case tolerances and our factory capability sheet?

Best regards,
Everett Zhang`,
}
