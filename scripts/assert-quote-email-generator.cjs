// 名称: 外贸英文报价邮件生成算法单元测试
// 描述: 校验三种报价风格、阶梯价格排序、FOB/CIF/DDP 防坑提示、反垃圾合规性与异常边界
// 路径: Globokit/scripts/assert-quote-email-generator.cjs
// 作者: everettlabs
// 更新时间: 2026-12-29

const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const {
  DEFAULT_QUOTE_EMAIL_INPUT,
  generateQuoteEmail,
} = loadTypescriptModule('lib/tools/quote-email-generator.ts')
const { analyzeColdEmail } = loadTypescriptModule('lib/tools/email-spam-checker.ts')

let count = 0
const ok = (cond, msg) => { count += 1; assert.ok(cond, msg) }

const formal = generateQuoteEmail(DEFAULT_QUOTE_EMAIL_INPUT)
ok(formal.subject.includes('FOB Ningbo'), '正式报价主题应包含贸易术语与港口')
ok(formal.body.includes('MOQ 500 pcs: USD 4.85 / pcs'), '应输出格式化的第一档阶梯报价')
ok(formal.body.includes('MOQ 5,000 pcs: USD 4.18 / pcs'), '应输出带千分位的第三档阶梯报价')
ok(formal.checklist.some((c) => c.id === 'fob-port'), 'FOB 条款应提示起运港规则')

// 生成的标准报价邮件应通过站内开发信垃圾词检测器高分校验
const spamCheck = analyzeColdEmail({ subject: formal.subject, body: formal.body })
ok(spamCheck.score >= 90 && spamCheck.matches.length === 0, `生成的报价邮件应零垃圾词且高分，实际 ${spamCheck.score}`)

const cif = generateQuoteEmail({
  ...DEFAULT_QUOTE_EMAIL_INPUT,
  style: 'tiered',
  incoterm: 'CIF',
  portOrCity: 'Hamburg',
  currency: 'EUR',
  validityDays: 45,
})
ok(cif.subject.startsWith('Volume Pricing Options:'), '阶梯风格应切换对应主题')
ok(cif.body.includes('EUR 4.85'), '币种切换为 EUR 应生效')
ok(cif.checklist.some((c) => c.id === 'cif-port'), 'CIF 应提示填写海外目的港')
ok(cif.checklist.some((c) => c.id === 'cif-insurance'), 'CIF 应提示 110% 货运险义务')
ok(cif.checklist.some((c) => c.id === 'long-validity'), '超过 30 天有效期应给出波动预警')

const dapRepeat = generateQuoteEmail({
  ...DEFAULT_QUOTE_EMAIL_INPUT,
  style: 'repeat',
  incoterm: 'DAP',
  portOrCity: 'Los Angeles Warehouse',
  tiers: [
    { moq: 1000, unit: 'sets', unitPrice: 8.5 },
    { moq: 3000, unit: 'sets', unitPrice: 9.2 },
  ],
})
ok(dapRepeat.subject.startsWith('Updated DAP'), '老客户返单风格主题应正确')
ok(dapRepeat.body.includes('excluded under DAP'), 'DAP 正文应自动补充不含进口税说明')
ok(dapRepeat.checklist.some((c) => c.id === 'tier-inversion'), '数量更大但单价更高应提示阶梯倒挂')

assert.throws(
  () => generateQuoteEmail({ ...DEFAULT_QUOTE_EMAIL_INPUT, productName: '   ' }),
  /产品名称/,
  '空产品名应报错'
)
count += 1

assert.throws(
  () => generateQuoteEmail({ ...DEFAULT_QUOTE_EMAIL_INPUT, tiers: [{ moq: 0, unit: 'pcs', unitPrice: 5 }] }),
  /大于 0/,
  '起订量为 0 应报错'
)
count += 1

console.log(`quote-email-generator: ${count} 条断言全部通过`)
