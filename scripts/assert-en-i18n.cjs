const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const { EN_TOP_TOOLS, getEnToolBySlug, isEnToolSlug } = loadTypescriptModule('lib/i18n/en-tools.ts')
const { TOOL_REGISTRY } = loadTypescriptModule('lib/tools/registry.ts')

const knownSlugs = new Set(TOOL_REGISTRY.map((tool) => tool.slug))
const seen = new Set()
let count = 0
const ok = (v, msg) => { count += 1; assert.ok(v, msg) }
const equal = (a, b, msg) => { count += 1; assert.equal(a, b, msg) }

equal(EN_TOP_TOOLS.length, 10, '英文版 Top 10 工具数量应为 10')

for (const tool of EN_TOP_TOOLS) {
  ok(!seen.has(tool.slug), `英文工具 slug 唯一: ${tool.slug}`)
  seen.add(tool.slug)
  ok(knownSlugs.has(tool.slug), `英文工具 slug 必须存在于主注册表: ${tool.slug}`)
  ok(isEnToolSlug(tool.slug), `isEnToolSlug 返回 true: ${tool.slug}`)
  ok(Boolean(getEnToolBySlug(tool.slug)), `getEnToolBySlug 可检索: ${tool.slug}`)
  ok(tool.highlights.length >= 3, `英文工具亮点不少于 3 条: ${tool.slug}`)
  ok(tool.faqs.length >= 1, `英文工具至少包含 1 条 FAQ: ${tool.slug}`)
}

equal(EN_TOP_TOOLS.filter((tool) => tool.hasEnCalculator).length, 5, '应内置 5 个交互式英文核心计算器')

console.log(`英文版 Top 10 与 hreflang 映射：${count} 条校验通过`)
