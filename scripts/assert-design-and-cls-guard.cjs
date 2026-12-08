// 名称: 设计系统与 CLS 防复发守卫测试
// 描述: 校验工具页 Suspense 占位高度、静态卡片禁用玻璃拟态与移动端页头触控目标尺寸
// 路径: Globokit/scripts/assert-design-and-cls-guard.cjs
// 作者: everettlabs
// 更新时间: 2026-12-08

const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const ROOT = path.resolve(__dirname, '..')

function walkTsx(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkTsx(full, out)
    else if (entry.name.endsWith('.tsx')) out.push(full)
  }
  return out
}

let assertions = 0

// 1. 工具页使用 <Suspense 时必须带稳定高度占位（ToolSuspenseFallback 或 min-h-）
const toolsDir = path.join(ROOT, 'app', 'tools')
for (const entry of fs.readdirSync(toolsDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue
  const pageFile = path.join(toolsDir, entry.name, 'page.tsx')
  if (!fs.existsSync(pageFile)) continue
  const content = fs.readFileSync(pageFile, 'utf8')
  if (content.includes('<Suspense')) {
    const hasStableFallback = content.includes('ToolSuspenseFallback') || content.includes('min-h-[')
    assert.ok(
      hasStableFallback,
      `app/tools/${entry.name}/page.tsx 使用了 <Suspense 但缺少固定高度骨架占位，容易触发高 CLS`
    )
    assertions++
  }
}

// 2. 静态页面与非浮层组件禁止残留 backdrop-blur-xl 与 shadow-2xl
const ALLOWED_BLUR_FILES = new Set([
  path.normalize('components/layout/navigation-mobile.tsx'),
])
const allTsx = [...walkTsx(path.join(ROOT, 'app')), ...walkTsx(path.join(ROOT, 'components'))]
for (const file of allTsx) {
  const rel = path.normalize(path.relative(ROOT, file))
  const content = fs.readFileSync(file, 'utf8')
  assert.ok(!content.includes('shadow-2xl'), `${rel} 违反 DESIGN.md：禁止使用 shadow-2xl`)
  assertions++
  if (!ALLOWED_BLUR_FILES.has(rel)) {
    assert.ok(!content.includes('backdrop-blur-xl'), `${rel} 违反 DESIGN.md：禁止静态卡片使用 backdrop-blur-xl`)
    assertions++
  }
}

// 3. 移动端页头图标按钮触控目标不低于 44px（h-11 w-11）
const mobileNav = fs.readFileSync(path.join(ROOT, 'components', 'layout', 'navigation-mobile.tsx'), 'utf8')
const themeToggle = fs.readFileSync(path.join(ROOT, 'components', 'theme', 'theme-toggle.tsx'), 'utf8')
assert.ok(
  (mobileNav.match(/h-11 w-11/g) || []).length >= 2,
  'navigation-mobile.tsx 移动端搜索与菜单按钮触控尺寸应为 h-11 w-11（44px）'
)
assert.ok(
  themeToggle.includes("compact && 'h-11 w-11'"),
  'theme-toggle.tsx compact 模式触控尺寸应为 h-11 w-11（44px）'
)
assertions += 2

console.log(`设计系统与 CLS 防复发守卫：${assertions} 条校验通过`)
