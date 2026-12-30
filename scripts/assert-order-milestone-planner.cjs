// 名称: 外贸跟单关键节点倒排计划算法单元测试
// 描述: 校验 ETD/ETA 两种锚点倒推、周末自动前移、总跨度与 Markdown 排期表生成及非法边界
// 路径: Globokit/scripts/assert-order-milestone-planner.cjs
// 作者: everettlabs
// 更新时间: 2026-12-30

const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const {
  DEFAULT_MILESTONE_INPUT,
  buildOrderMilestonePlan,
} = loadTypescriptModule('lib/tools/order-milestone-planner.ts')

let count = 0
const ok = (cond, msg) => { count += 1; assert.ok(cond, msg) }

const etdPlan = buildOrderMilestonePlan(DEFAULT_MILESTONE_INPUT)
ok(etdPlan.etdDate === '2027-03-15', 'ETD 锚点应保持目标日期')
ok(etdPlan.etaDate === null, 'ETD 锚点下 etaDate 应为 null')
ok(etdPlan.milestones.length === 7, 'ETD 模式应输出 7 个关键节点')
ok(etdPlan.totalSpanDays >= 40, `总跨度应 >= 40 天，实际 ${etdPlan.totalSpanDays}`)
ok(etdPlan.markdown.includes('| 日期 | 星期 | 关键节点 |'), 'Markdown 表头完整')

for (const m of etdPlan.milestones.filter((item) => item.id !== 'etd')) {
  ok(m.weekday !== '周六' && m.weekday !== '周日', `开启避周末时 ${m.id} 不应落在周末，实际 ${m.weekday}`)
}

const etaPlan = buildOrderMilestonePlan({
  ...DEFAULT_MILESTONE_INPUT,
  anchorType: 'eta',
  targetDate: '2027-05-01',
  transitDays: 30,
  skipWeekends: false,
})
ok(etaPlan.etaDate === '2027-05-01', 'ETA 模式应保留目标到港日')
ok(etaPlan.etdDate === '2027-04-01', `2027-05-01 减 30 天应为 2027-04-01，实际 ${etaPlan.etdDate}`)
ok(etaPlan.milestones.length === 8, 'ETA 模式应输出 8 个节点（含 ETA）')

assert.throws(
  () => buildOrderMilestonePlan({ ...DEFAULT_MILESTONE_INPUT, targetDate: '2027-02-30' }),
  /有效/,
  '非法日历日期应报错'
)
count += 1

assert.throws(
  () => buildOrderMilestonePlan({ ...DEFAULT_MILESTONE_INPUT, productionDays: -5 }),
  /整数天/,
  '负生产天数应报错'
)
count += 1

console.log(`order-milestone-planner: ${count} 条断言全部通过`)
