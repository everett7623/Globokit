// 名称: 外贸营销内容日历生成算法
// 描述: 复用站内 171 国 2025–2027 节假日数据，按目标市场与季度生成带节前预热节点的邮件/社媒营销排期，支持导出 Markdown 与 CSV
// 路径: Globokit/lib/tools/trade-content-calendar.ts
// 作者: everettlabs
// 更新时间: 2026-12-25

import {
  countries,
  getCountryHolidays,
  SUPPORTED_HOLIDAY_YEARS,
  type Holiday,
} from './holiday-query'

export type SupportedCalendarYear = (typeof SUPPORTED_HOLIDAY_YEARS)[number]
export type CalendarQuarter = 0 | 1 | 2 | 3 | 4
export type CalendarChannel = 'all' | 'email' | 'social'

export interface ContentCalendarInput {
  countryCode: string
  year: SupportedCalendarYear
  quarter: CalendarQuarter
  leadDays: number
  channel: CalendarChannel
}

export interface ContentCalendarItem {
  id: string
  holidayDate: string
  preheatDate: string
  holidayName: string
  holidayNameCN: string
  impact: Holiday['impact']
  channelLabel: string
  actionPlan: string
  subjectIdea: string
}

export interface ContentCalendarResult {
  countryCode: string
  countryName: string
  countryFlag: string
  year: SupportedCalendarYear
  quarterLabel: string
  leadDays: number
  totalCount: number
  highImpactCount: number
  items: ContentCalendarItem[]
  markdown: string
  csv: string
}

export const POPULAR_MARKET_CODES = ['US', 'DE', 'GB', 'FR', 'JP', 'AU', 'CA', 'AE', 'SA', 'BR', 'MX', 'SG'] as const

function subtractDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const utc = Date.UTC(y, m - 1, d) - days * 86_400_000
  const target = new Date(utc)
  const yyyy = target.getUTCFullYear()
  const mm = String(target.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(target.getUTCDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function isInQuarter(isoDate: string, quarter: CalendarQuarter): boolean {
  if (quarter === 0) return true
  const month = Number(isoDate.split('-')[1])
  const startMonth = (quarter - 1) * 3 + 1
  return month >= startMonth && month <= startMonth + 2
}

function getQuarterLabel(quarter: CalendarQuarter): string {
  if (quarter === 0) return '全年（Q1–Q4）'
  return `Q${quarter}`
}

function buildActionAndSubject(holiday: Holiday, channel: CalendarChannel, leadDays: number): {
  channelLabel: string
  actionPlan: string
  subjectIdea: string
} {
  const displayName = holiday.name
  if (channel === 'email') {
    const action =
      holiday.impact === 'high'
        ? `节前 ${leadDays} 天发备货与截单提醒，节前 2 天发祝福邮件，假期期间暂停催单`
        : `节前 ${leadDays} 天借节日主题做轻跟进，避免强推销`
    return {
      channelLabel: '外贸邮件',
      actionPlan: action,
      subjectIdea: `Warm wishes for ${displayName} & shipping schedule reminder`,
    }
  }

  if (channel === 'social') {
    const action =
      holiday.impact === 'high'
        ? `节前 ${leadDays} 天发布行业/产品节日场景帖，节日当天发品牌祝福海报（LinkedIn / FB）`
        : `节前 ${leadDays} 天准备社媒轻互动帖或客户案例回顾`
    return {
      channelLabel: '海外社媒',
      actionPlan: action,
      subjectIdea: `Happy ${displayName}! How our partners prepare ahead of the holiday`,
    }
  }

  const action =
    holiday.impact === 'high'
      ? `双渠道：节前 ${leadDays} 天邮件提醒截单/交期 + 社媒预热，节日当天发祝福海报并暂停催单`
      : `双渠道：社媒发节日主题内容，重点客户发简短节日问候邮件`
  return {
    channelLabel: '邮件 + 社媒',
    actionPlan: action,
    subjectIdea: `Wishing your team a great ${displayName} (+ delivery notice)`,
  }
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`
  }
  return safe
}

function escapeMarkdownCell(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ')
}

export function generateTradeContentCalendar(input: ContentCalendarInput): ContentCalendarResult {
  const code = input.countryCode.trim().toUpperCase()
  const country = countries[code]
  if (!country) {
    throw new Error(`未找到国家代码「${input.countryCode}」，请重新选择目标市场`)
  }
  if (!SUPPORTED_HOLIDAY_YEARS.includes(input.year)) {
    throw new Error(`暂仅支持 ${SUPPORTED_HOLIDAY_YEARS.join(' / ')} 年节假日数据`)
  }
  if (!Number.isInteger(input.leadDays) || input.leadDays < 1 || input.leadDays > 60) {
    throw new Error('节前预热提前天数需为 1–60 之间的整数')
  }

  const holidays = getCountryHolidays(code, input.year)
    .filter((item) => isInQuarter(item.date, input.quarter))
    .sort((a, b) => a.date.localeCompare(b.date))

  const items: ContentCalendarItem[] = holidays.map((holiday, index) => {
    const plan = buildActionAndSubject(holiday, input.channel, input.leadDays)
    return {
      id: `${code}-${holiday.date}-${index}`,
      holidayDate: holiday.date,
      preheatDate: subtractDaysIso(holiday.date, input.leadDays),
      holidayName: holiday.name,
      holidayNameCN: holiday.nameCN || holiday.name,
      impact: holiday.impact,
      channelLabel: plan.channelLabel,
      actionPlan: plan.actionPlan,
      subjectIdea: plan.subjectIdea,
    }
  })

  const quarterLabel = getQuarterLabel(input.quarter)
  const highImpactCount = items.filter((item) => item.impact === 'high').length

  const mdLines = [
    `# ${country.name}（${code}）${input.year} ${quarterLabel} 外贸营销内容日历`,
    '',
    `> 节前预热提前天数：${input.leadDays} 天｜共 ${items.length} 个节假日节点（高影响大假 ${highImpactCount} 个）`,
    '',
    '| 预热启动日 | 节假日日期 | 节日名称 | 影响级别 | 渠道 | 推荐动作 | 英文主题参考 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
    ...items.map((item) =>
      `| ${item.preheatDate} | ${item.holidayDate} | ${escapeMarkdownCell(item.holidayNameCN)} (${escapeMarkdownCell(item.holidayName)}) | ${item.impact.toUpperCase()} | ${item.channelLabel} | ${escapeMarkdownCell(item.actionPlan)} | ${escapeMarkdownCell(item.subjectIdea)} |`
    ),
  ]

  const csvHeader = ['预热启动日', '节假日日期', '节日中文名', '节日英文名', '影响级别', '推广渠道', '推荐动作', '英文主题参考']
  const csvRows = items.map((item) => [
    item.preheatDate,
    item.holidayDate,
    item.holidayNameCN,
    item.holidayName,
    item.impact,
    item.channelLabel,
    item.actionPlan,
    item.subjectIdea,
  ])
  const csv = [csvHeader, ...csvRows]
    .map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(','))
    .join('\r\n')

  return {
    countryCode: code,
    countryName: country.name,
    countryFlag: country.flag,
    year: input.year,
    quarterLabel,
    leadDays: input.leadDays,
    totalCount: items.length,
    highImpactCount,
    items,
    markdown: mdLines.join('\n'),
    csv,
  }
}

export function getCalendarMarketOptions(): Array<{ code: string; label: string; region: string }> {
  return Object.entries(countries).map(([code, country]) => ({
    code,
    label: `${country.flag} ${country.name} (${code})`,
    region: country.region,
  }))
}
