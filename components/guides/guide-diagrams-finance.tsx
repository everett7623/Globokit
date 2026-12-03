// 名称: 退税、信用证与单证催款出版级 SVG 决策图
// 描述: 为出口退税、信用证审单贴现与单证催款指南提供自适应深浅模式的矢量流程图
// 路径: Globokit/components/guides/guide-diagrams-finance.tsx
// 作者: everettlabs
// 更新时间: 2026-12-03

export function ExportRebateBridgeDiagram() {
  return (
    <svg viewBox="0 0 760 200" role="img" aria-label="外贸企业出口退税与征退税差利润桥接示意图" className="h-auto w-full text-slate-900 dark:text-slate-100">
      <rect x="0" y="0" width="760" height="200" rx="8" className="fill-slate-50 dark:fill-slate-950/70" />
      <g transform="translate(22, 32)">
        <rect x="0" y="36" width="148" height="68" rx="6" className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-white/15" />
        <text x="74" y="62" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold dark:fill-white">含税采购发票</text>
        <text x="74" y="84" textAnchor="middle" className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400">例: ¥113,000 (13%)</text>

        <line x1="148" y1="70" x2="184" y2="70" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />

        <rect x="184" y="36" width="152" height="68" rx="6" className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-white/15" />
        <text x="260" y="62" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold dark:fill-white">不含税计税基数</text>
        <text x="260" y="84" textAnchor="middle" className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400">÷ (1+13%) = ¥100,000</text>

        <line x1="336" y1="54" x2="380" y2="30" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="336" y1="86" x2="380" y2="110" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />

        <rect x="380" y="2" width="166" height="58" rx="6" className="fill-emerald-700/12 stroke-emerald-600 dark:fill-teal-400/15 dark:stroke-teal-400" />
        <text x="463" y="26" textAnchor="middle" className="fill-emerald-800 text-[11px] font-semibold dark:fill-teal-200">预计出口退税（增利）</text>
        <text x="463" y="45" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] dark:fill-slate-200">基数 × 退税率 (如 9%)</text>

        <rect x="380" y="80" width="166" height="58" rx="6" className="fill-amber-500/12 stroke-amber-500 dark:fill-amber-400/15 dark:stroke-amber-300" />
        <text x="463" y="104" textAnchor="middle" className="fill-amber-800 text-[11px] font-semibold dark:fill-amber-200">征退税差（转入成本）</text>
        <text x="463" y="123" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] dark:fill-slate-200">基数 × (13% − 9%)</text>

        <line x1="546" y1="30" x2="584" y2="70" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="546" y1="110" x2="584" y2="70" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />

        <rect x="584" y="36" width="132" height="68" rx="6" className="fill-emerald-700 dark:fill-teal-500" />
        <text x="650" y="62" textAnchor="middle" className="fill-white text-[12px] font-bold dark:fill-slate-950">退税后净利</text>
        <text x="650" y="84" textAnchor="middle" className="fill-emerald-100 text-[10px] dark:fill-slate-900">FOB结汇 + 退税 − 成本</text>
      </g>
    </svg>
  )
}

export function LcWorkflowDiagram() {
  const nodes = [
    { step: '01', title: 'MT700 初审', sub: '核查软条款/开证行', accent: false },
    { step: '02', title: '一次性改证', sub: '修正44C/31D/46A', accent: false },
    { step: '03', title: '27 项自查', sub: '单证一致/零不符点', accent: true },
    { step: '04', title: '承兑交单', sub: '21 天交单期内递交', accent: false },
    { step: '05', title: '贴现 vs 持有', sub: '比对360天年化成本', accent: true },
  ]

  return (
    <svg viewBox="0 0 760 165" role="img" aria-label="信用证审单交单与远期贴现 5 步决策链路图" className="h-auto w-full text-slate-900 dark:text-slate-100">
      <rect x="0" y="0" width="760" height="165" rx="8" className="fill-slate-50 dark:fill-slate-950/70" />
      {nodes.map((node, idx) => {
        const x = 18 + idx * 148
        return (
          <g key={node.step}>
            <rect
              x={x}
              y="36"
              width="132"
              height="92"
              rx="6"
              className={
                node.accent
                  ? 'fill-emerald-700/10 stroke-emerald-600 dark:fill-teal-400/12 dark:stroke-teal-400'
                  : 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-white/15'
              }
              strokeWidth="1.2"
            />
            <text x={x + 12} y="58" className="fill-emerald-700 font-mono text-[11px] font-bold dark:fill-teal-300">STEP {node.step}</text>
            <text x={x + 12} y="82" className="fill-slate-900 text-[13px] font-semibold dark:fill-white">{node.title}</text>
            <text x={x + 12} y="106" className="fill-slate-500 text-[10px] dark:fill-slate-400">{node.sub}</text>
            {idx < nodes.length - 1 && (
              <line x1={x + 132} y1="82" x2={x + 148} y2="82" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function DocsCollectionDiagram() {
  const tiers = [
    { days: '逾期 1–3 天', label: '友好提醒', tone: 'fill-emerald-600/15 stroke-emerald-600', text: 'fill-emerald-800 dark:fill-teal-200', action: '附 CI 与水单指引' },
    { days: '逾期 4–10 天', label: '首次正式催款', tone: 'fill-sky-600/15 stroke-sky-600', text: 'fill-sky-800 dark:fill-sky-200', action: '锁定打款日/MT103' },
    { days: '逾期 11–21 天', label: '二次严肃升级', tone: 'fill-amber-500/18 stroke-amber-600', text: 'fill-amber-800 dark:fill-amber-200', action: '抄送主管/暂停排产' },
    { days: '逾期 22+ 天', label: '最后通牒', tone: 'fill-rose-600/15 stroke-rose-600', text: 'fill-rose-800 dark:fill-rose-200', action: '中信保报损/止损' },
  ]

  return (
    <svg viewBox="0 0 760 175" role="img" aria-label="外贸尾款逾期四档渐进催款升级阶梯图" className="h-auto w-full text-slate-900 dark:text-slate-100">
      <rect x="0" y="0" width="760" height="175" rx="8" className="fill-slate-50 dark:fill-slate-950/70" />
      <text x="22" y="28" className="fill-slate-700 text-[12px] font-semibold dark:fill-slate-200">
        尾款逾期四档催收节奏阶梯（先对齐 CI / PL / 提单无争议，再逐级升级沟通）
      </text>
      {tiers.map((tier, idx) => {
        const x = 22 + idx * 182
        return (
          <g key={tier.days}>
            <rect x={x} y="46" width="166" height="106" rx="6" className={tier.tone} strokeWidth="1.2" />
            <text x={x + 12} y="70" className="fill-slate-500 font-mono text-[11px] font-semibold dark:fill-slate-300">{tier.days}</text>
            <text x={x + 12} y="96" className={`text-[14px] font-bold ${tier.text}`}>{tier.label}</text>
            <text x={x + 12} y="126" className="fill-slate-600 text-[11px] dark:fill-slate-300">{tier.action}</text>
            {idx < tiers.length - 1 && (
              <line x1={x + 166} y1="99" x2={x + 182} y2="99" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" />
            )}
          </g>
        )
      })}
    </svg>
  )
}
