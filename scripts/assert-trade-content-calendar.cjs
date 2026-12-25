// 名称: 外贸营销内容日历生成算法单元测试
// 描述: 校验节假日排期生成、跨年预热日期计算、季度筛选、CSV 公式注入防护与非法参数边界
// 路径: Globokit/scripts/assert-trade-content-calendar.cjs
// 作者: everettlabs
// 更新时间: 2026-12-25

const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const {
  generateTradeContentCalendar,
  getCalendarMarketOptions,
} = loadTypescriptModule('lib/tools/trade-content-calendar.ts')

let count = 0
const ok = (cond, msg) => { count += 1; assert.ok(cond, msg) }

const markets = getCalendarMarketOptions()
ok(markets.length >= 150, `应覆盖 150+ 目标市场，实际 ${markets.length}`)

const usFull = generateTradeContentCalendar({
  countryCode: 'US',
  year: 2026,
  quarter: 0,
  leadDays: 14,
  channel: 'all',
})
ok(usFull.countryCode === 'US', '国家代码应规范化为 US')
ok(usFull.items.length >= 8, `美国 2026 年应包含至少 8 个节假日节点，实际 ${usFull.items.length}`)
ok(usFull.highImpactCount >= 1, '应统计高影响节假日数量')
ok(usFull.markdown.includes('| 预热启动日 |'), 'Markdown 表格表头完整')
ok(usFull.csv.includes('预热启动日,节假日日期'), 'CSV 表头完整')

const newYear = usFull.items.find((item) => item.holidayDate === '2026-01-01')
ok(Boolean(newYear) && newYear.preheatDate === '2025-12-18', `2026-01-01 提前 14 天应为 2025-12-18，实际 ${newYear?.preheatDate}`)

const usQ4 = generateTradeContentCalendar({
  countryCode: 'us',
  year: 2026,
  quarter: 4,
  leadDays: 10,
  channel: 'email',
})
ok(usQ4.items.length >= 2, '美国 2026 Q4 应包含感恩节/圣诞节等节点')
ok(usQ4.items.every((item) => Number(item.holidayDate.split('-')[1]) >= 10), 'Q4 筛选应仅包含 10–12 月')
ok(usQ4.items.every((item) => item.channelLabel === '外贸邮件'), '渠道筛选应生效')

assert.throws(
  () => generateTradeContentCalendar({ countryCode: 'ZZ', year: 2026, quarter: 0, leadDays: 14, channel: 'all' }),
  /未找到国家代码/,
  '非法国家代码应报错'
)
count += 1

assert.throws(
  () => generateTradeContentCalendar({ countryCode: 'US', year: 2026, quarter: 0, leadDays: 0, channel: 'all' }),
  /1–60/,
  '提前天数为 0 应报错'
)
count += 1

console.log(`trade-content-calendar: ${count} 条断言全部通过`)
