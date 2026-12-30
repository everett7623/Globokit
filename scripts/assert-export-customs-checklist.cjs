// 名称: 出口报关与单证要素自查清单单元测试
// 描述: 校验贸易方式、运输渠道、退税/商检/熏蒸/品牌/危品动态条目及核对单文本生成
// 路径: Globokit/scripts/assert-export-customs-checklist.cjs
// 作者: everettlabs
// 更新时间: 2026-12-30

const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const {
  DEFAULT_CUSTOMS_INPUT,
  buildCustomsChecklist,
  buildCustomsChecklistSummary,
} = loadTypescriptModule('lib/tools/export-customs-checklist.ts')

let count = 0
const ok = (cond, msg) => { count += 1; assert.ok(cond, msg) }

const base = buildCustomsChecklist(DEFAULT_CUSTOMS_INPUT)
ok(base.items.some((i) => i.id === 'ci-pl-contract'), '必含三单一致核对')
ok(base.items.some((i) => i.id === 'sea-so-vgm'), '海运模式应包含 S/O 与 VGM 核对')
ok(base.items.some((i) => i.id === 'ippc-fumigation'), '勾选木质包装应包含 IPPC 熏蒸项')
ok(base.items.some((i) => i.id === 'rebate-vat-invoice'), '勾选退税应包含进项专票核对')
ok(base.riskAlerts.length >= 1, '勾选木质包装应给出风险提醒')

const fullRisk = buildCustomsChecklist({
  tradeMode: 'cbec-9810',
  shippingMode: 'air',
  needsTaxRebate: true,
  needsInspection: true,
  hasWoodPackaging: true,
  hasBrandOrIp: true,
  isBatteryOrHazmat: true,
})
ok(fullRisk.items.some((i) => i.id === 'cbec-9810-warehouse'), '9810 模式应包含海外仓备案项')
ok(fullRisk.items.some((i) => i.id === 'air-awb-security'), '空运应包含运单与非危保函项')
ok(fullRisk.items.some((i) => i.id === 'ciq-clearance'), '商检应包含电子底账项')
ok(fullRisk.items.some((i) => i.id === 'ip-authorization'), '品牌涉 IP 应包含授权书核查')
ok(fullRisk.items.some((i) => i.id === 'msds-un383'), '带电危品应包含 MSDS 与 UN38.3')
ok(fullRisk.riskAlerts.length >= 4, `全高风险配置应触发至少 4 条提醒，实际 ${fullRisk.riskAlerts.length}`)

const sampleTax = buildCustomsChecklist({
  ...DEFAULT_CUSTOMS_INPUT,
  tradeMode: 'sample',
  shippingMode: 'express',
  needsTaxRebate: true,
})
ok(sampleTax.items.some((i) => i.id === 'sample-value'), '样品模式应包含合理估值提示')
ok(sampleTax.riskAlerts.some((a) => a.includes('退税')), '样品勾选退税应给出提示')

const summary = buildCustomsChecklistSummary(base, new Set(['ci-pl-contract', 'hs-elements']))
ok(summary.includes('进度：2/' + base.items.length), '核对单摘要应准确统计已勾选数')
ok(summary.includes('[x] [单证齐套]'), '已勾选项应标记为 [x]')

console.log(`export-customs-checklist: ${count} 条断言全部通过`)
