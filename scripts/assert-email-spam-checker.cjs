// 名称: 外贸开发信垃圾词自检算法单元测试
// 描述: 校验垃圾词识别、伪造 RE 前缀、短链扣分、规范开发信高分与空输入边界
// 路径: Globokit/scripts/assert-email-spam-checker.cjs
// 作者: everettlabs
// 更新时间: 2026-12-25

const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const {
  analyzeColdEmail,
  SAMPLE_CLEAN_EMAIL,
  SAMPLE_RISKY_EMAIL,
} = loadTypescriptModule('lib/tools/email-spam-checker.ts')

let count = 0
const ok = (cond, msg) => { count += 1; assert.ok(cond, msg) }

assert.throws(() => analyzeColdEmail({ subject: '  ', body: '' }), /至少输入/, '空输入应报错')
count += 1

const clean = analyzeColdEmail(SAMPLE_CLEAN_EMAIL)
ok(clean.score >= 90, `规范开发信应获高分，实际 ${clean.score}`)
ok(clean.level === 'safe', '规范开发信应判定为 safe')
ok(clean.matches.length === 0, '规范开发信不应命中垃圾词')
ok(clean.issues.length === 0, '规范开发信不应有结构问题')
ok(clean.metrics.bodyWords > 30, '规范开发信正文字数统计正确')

const risky = analyzeColdEmail(SAMPLE_RISKY_EMAIL)
ok(risky.score < 55, `高危示例应为低分，实际 ${risky.score}`)
ok(risky.level === 'high-risk', '高危示例应判定为 high-risk')
ok(risky.matches.some((m) => m.phrase === '100% free'), '应命中 100% free')
ok(risky.matches.some((m) => m.phrase === 'wire transfer'), '应命中 wire transfer')
ok(risky.matches.some((m) => m.phrase === 'dear friend'), '应命中 dear friend')
ok(risky.issues.some((i) => i.id === 'fake-reply-prefix'), '应检出伪造 RE: 前缀')
ok(risky.issues.some((i) => i.id === 'short-links'), '应检出短链接风险')
ok(risky.issues.some((i) => i.id === 'too-many-links'), '应检出外链过多')
ok(risky.issues.some((i) => i.id === 'too-many-exclamations'), '应检出感叹号过多')
ok(risky.metrics.shortLinkCount === 1, '短链数量统计应为 1')
ok(risky.summaryText.includes('综合评分'), '应生成可复制的自检报告')

const missingSubject = analyzeColdEmail({ subject: '', body: 'Hello Sarah, we manufacture industrial valves.' })
ok(missingSubject.issues.some((i) => i.id === 'missing-subject'), '缺少主题应触发扣分')

console.log(`email-spam-checker: ${count} 条断言全部通过`)
