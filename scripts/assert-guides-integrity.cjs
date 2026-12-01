const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const { TRADE_GUIDES, getGuideBySlug, getGuidesForTool } = loadTypescriptModule('lib/guides/index.ts')
const { TOOL_REGISTRY } = loadTypescriptModule('lib/tools/registry.ts')

const knownToolSlugs = new Set(TOOL_REGISTRY.map((tool) => tool.slug))
const seenGuideSlugs = new Set()
let count = 0
const ok = (v, msg) => { count += 1; assert.ok(v, msg) }

ok(TRADE_GUIDES.length >= 6, '首批至少包含 6 篇实操指南')

for (const guide of TRADE_GUIDES) {
  ok(!seenGuideSlugs.has(guide.slug), `指南 slug 唯一: ${guide.slug}`)
  seenGuideSlugs.add(guide.slug)
  ok(Boolean(getGuideBySlug(guide.slug)), `getGuideBySlug 可检索: ${guide.slug}`)
  ok(guide.keyTakeaways.length >= 3, `核心结论不少于 3 条: ${guide.slug}`)
  ok(guide.sections.length >= 3, `正文章节不少于 3 节: ${guide.slug}`)
  ok(guide.faqs.length >= 3, `FAQ 不少于 3 条: ${guide.slug}`)
  ok(guide.toolSlugs.length >= 2, `至少关联 2 款站内工具: ${guide.slug}`)

  const hasFormulaOrTable = guide.sections.some((section) => Boolean(section.formulas?.length) || Boolean(section.table))
  ok(hasFormulaOrTable, `指南至少包含公式块或对比表: ${guide.slug}`)

  for (const toolSlug of guide.toolSlugs) {
    ok(knownToolSlugs.has(toolSlug), `指南 ${guide.slug} 关联工具存在: ${toolSlug}`)
  }
}

ok(getGuidesForTool('quote-calculator').length >= 2, '报价计算器应反向命中多篇实操指南')
ok(getGuidesForTool('container-load-calculator').length >= 1, '装柜计算器应反向命中实操指南')

console.log(`外贸实操指南完整性：${count} 条校验通过（${TRADE_GUIDES.length} 篇指南）`)
