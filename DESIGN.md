# DESIGN.md — Globokit 精密外贸工作台设计系统

> 定位：面向外贸业务员、跟单、采购与跨境卖家的纯前端专业工具台（**Operate + Read** 模式）  
> 综合融合原则：Hallmark（反 AI 模板味与结构化节奏）· UI/UX Pro Max & Google Stitch（令牌化色彩与表面层级）· Taste Skill（视觉克制与对比）· Jakub's Skills（光学边界、物理缓动与排版细节）· Diagram Design & Archify（出版级矢量 SVG 决策图）

---

## 一、核心设计哲学

1. **精密克制（Operate First）**：用户打开工具是为了算报价、查装柜、开单证，信息可读性与操作效率永远高于视觉炫技。
2. **层次优于装饰**：用中性表面阶梯（页面底色 → 卡片表面 → 内嵌计算区）与 `1px` 清晰边界建立层次，不靠大面积渐变或厚重阴影堆砌。
3. **细节见品质**：所有金额、箱数、汇率、利用率强制 `tabular-nums` 等宽数字对齐；标题启用 `text-balance` 防止孤词换行；交互采用物理缓动曲线与细腻按压反馈。
4. **图形即文档**：高频外贸决策指南与流程说明必须配出版级矢量 SVG 示意图（深浅主题自适应、高对比度、零外部位图依赖）。

---

## 二、严禁清单（Anti-AI-Slop Rules）

| 类别 | 严格禁止 | 推荐替代 |
| :--- | :--- | :--- |
| 背景与色彩 | 大面积高饱和渐变背景、蓝紫霓虹渐变、发光描边 | 纯净中性画布（`#f8fafc` / `#090e17`）+ 单一品牌主色（Emerald/Teal） |
| 玻璃与阴影 | 大面积 `backdrop-blur-xl` 玻璃拟态、千篇一律的 `shadow-2xl` / `shadow-xl` | 实底或微透表面（`bg-white` / `bg-slate-950`）+ `1px` 光学边界 + 克制低扩散投影 |
| 装饰与动效 | 装饰性全屏网格线、炫彩渐变图标块、卡片大幅上跳（`hover:-translate-y-1`） | 语义纯色图标容器、边框高亮与极克制微交互（`150ms cubic-bezier(0.22,1,0.36,1)`） |
| 3D / 演示风 | 3D 滚动运镜、视差动画、粒子背景、自动轮播 | 稳定可扫描的网格、清晰数据表、出版级静态/交互矢量 SVG 图 |

---

## 三、色彩与表面层级令牌（Tailwind CSS v4 `@theme`）

| 角色 | 日间模式 | 夜间模式 | 用途 |
| :--- | :--- | :--- | :--- |
| 画布底色 Canvas | `#f8fafc` (`slate-50`) | `#090e17` | 全站主背景 |
| 卡片表面 Surface | `#ffffff` | `#0f172a` (`slate-900`) | 表单、结果卡、目录卡 |
| 次级内嵌 Subtle | `#f1f5f9` (`slate-100/70`) | `#162032` | 公式块、数据指标行、只读汇总区 |
| 光学边界 Border | `slate-200/90` | `white/10` | 卡片、输入框、表格线 |
| 品牌主色 Primary | `emerald-700` (`#047857`) | `teal-300` (`#5eead4`) | 主操作、高亮指标、当前激活态 |
| 语义状态色 | Emerald / Amber / Rose | Emerald / Amber / Rose | 盈利/提示/亏损与告警 |

---

## 四、排版、微交互与图表规范

- **排版与数字**：
  - 页面主标题：`text-2xl sm:text-3xl font-bold tracking-tight text-balance`。
  - 区块标题：`text-lg sm:text-xl font-semibold tracking-tight`。
  - 所有数字输入、表格数值、统计指标强制 `tabular-nums`，避免实时计算时数字左右抖动。
- **光学与微交互（Jakub's Skills）**：
  - 卡片默认使用 `.workstation-card`（`1px` 清晰边框 + 低对比度双层光学投影），悬停仅强调边框与标题色，避免夸张浮动。
  - 按钮与可点击操作统一使用 `cubic-bezier(0.22, 1, 0.36, 1)` 过渡，支持 `prefers-reduced-motion` 自动降级；移动端触控区不低于 `44px`。
- **出版级 SVG 决策图（Diagram Design / Archify）**：
  - 所有指南流程图与结构图使用纯语义 `<svg viewBox="...">` 实现，字号清晰、配色严格复用站内中性灰 + 品牌翠绿 + 警示琥珀三色体系，兼容日/夜间主题与无障碍 `role="img"` + `aria-label`。
