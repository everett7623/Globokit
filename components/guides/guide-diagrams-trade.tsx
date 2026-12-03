// 名称: 贸易条款与物流装柜出版级 SVG 决策图
// 描述: 为报价条款、装柜混摆与空运计费重指南提供自适应深浅模式的矢量架构/剖面示意图
// 路径: Globokit/components/guides/guide-diagrams-trade.tsx
// 作者: everettlabs
// 更新时间: 2026-12-03

export function IncotermsBoundaryDiagram() {
  const stages = ['工厂交货', '国内拖车报关', '装运港上船', '国际主运费', '货运保险', '目的港清关关税']
  const rows = [
    { term: 'EXW', seller: 1, risk: 1 },
    { term: 'FOB', seller: 3, risk: 3 },
    { term: 'CFR', seller: 4, risk: 3 },
    { term: 'CIF', seller: 5, risk: 3 },
    { term: 'DDP', seller: 6, risk: 6 },
  ]

  return (
    <svg viewBox="0 0 760 270" role="img" aria-label="Incoterms 2020 EXW FOB CFR CIF DDP 费用与风险边界示意图" className="h-auto w-full text-slate-900 dark:text-slate-100">
      <rect x="0" y="0" width="760" height="270" rx="8" className="fill-slate-50 dark:fill-slate-950/70" />
      <text x="20" y="28" className="fill-slate-500 text-[11px] font-semibold dark:fill-slate-400">术语</text>
      {stages.map((label, idx) => (
        <text key={label} x={100 + idx * 106 + 50} y="28" textAnchor="middle" className="fill-slate-600 text-[11px] font-medium dark:fill-slate-300">
          {label}
        </text>
      ))}
      {rows.map((row, rIdx) => {
        const y = 48 + rIdx * 38
        const riskX = 100 + row.risk * 106 - 2
        return (
          <g key={row.term}>
            <text x="20" y={y + 18} className="fill-slate-900 font-mono text-[13px] font-bold dark:fill-white">{row.term}</text>
            {stages.map((stage, cIdx) => {
              const isSeller = cIdx < row.seller
              return (
                <rect
                  key={`${row.term}-${stage}`}
                  x={100 + cIdx * 106}
                  y={y}
                  width="100"
                  height="26"
                  rx="4"
                  className={isSeller ? 'fill-emerald-600/85 dark:fill-teal-500/80' : 'fill-slate-200 dark:fill-slate-800'}
                />
              )
            })}
            <line x1={riskX} y1={y - 4} x2={riskX} y2={y + 30} stroke="#d97706" strokeWidth="2.5" strokeDasharray="3 2" />
            <circle cx={riskX} cy={y - 4} r="3.5" fill="#d97706" />
          </g>
        )
      })}
      <g transform="translate(20, 246)">
        <rect x="0" y="-9" width="14" height="10" rx="2" className="fill-emerald-600/85 dark:fill-teal-500/80" />
        <text x="20" y="0" className="fill-slate-600 text-[11px] dark:fill-slate-300">卖方承担费用</text>
        <rect x="115" y="-9" width="14" height="10" rx="2" className="fill-slate-200 dark:fill-slate-800" />
        <text x="135" y="0" className="fill-slate-600 text-[11px] dark:fill-slate-300">买方承担费用</text>
        <line x1="235" y1="-4" x2="255" y2="-4" stroke="#d97706" strokeWidth="2.5" strokeDasharray="3 2" />
        <text x="262" y="0" className="fill-amber-700 text-[11px] font-medium dark:fill-amber-300">风险转移节点（注意 CIF 在装船时即转移风险）</text>
      </g>
    </svg>
  )
}

export function ContainerMixedPackingDiagram() {
  return (
    <svg viewBox="0 0 760 250" role="img" aria-label="40HQ 集装箱 60x40x35cm 纸箱宽边余量 90 度旋转混摆平面示意图" className="h-auto w-full text-slate-900 dark:text-slate-100">
      <rect x="0" y="0" width="760" height="250" rx="8" className="fill-slate-50 dark:fill-slate-950/70" />
      <text x="24" y="26" className="fill-slate-700 text-[12px] font-semibold dark:fill-slate-200">
        40HQ 俯视单层排布对比（内宽 235 cm × 内长 1203 cm，外箱 60×40×35 cm，保持竖直共 7 层）
      </text>
      <rect x="24" y="42" width="560" height="164" rx="4" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((col) => (
          <rect
            key={`p-${row}-${col}`}
            x={30 + col * 54.5}
            y={48 + row * 38}
            width="51"
            height="34"
            rx="2"
            className="fill-emerald-600/20 stroke-emerald-700 dark:fill-teal-400/20 dark:stroke-teal-400"
            strokeWidth="1"
          />
        ))
      )}
      {[0, 1, 2, 3, 4, 5, 6].map((col) => (
        <rect
          key={`m-${col}`}
          x={30 + col * 78}
          y={166}
          width="74"
          height="34"
          rx="2"
          className="fill-amber-500/25 stroke-amber-600 dark:fill-amber-400/25 dark:stroke-amber-300"
          strokeWidth="1.2"
        />
      ))}
      <g transform="translate(600, 48)">
        <rect x="0" y="0" width="140" height="72" rx="6" className="fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-white/10" />
        <text x="12" y="22" className="fill-emerald-700 text-[11px] font-semibold dark:fill-teal-300">主区（40×60 摆放）</text>
        <text x="12" y="40" className="fill-slate-600 font-mono text-[11px] dark:fill-slate-300">30列 × 3排 = 90箱/层</text>
        <text x="12" y="58" className="fill-slate-500 text-[10px] dark:fill-slate-400">占宽 180 cm，余 55 cm</text>

        <rect x="0" y="84" width="140" height="74" rx="6" className="fill-white stroke-amber-300 dark:fill-slate-900 dark:stroke-amber-400/40" />
        <text x="12" y="106" className="fill-amber-700 text-[11px] font-semibold dark:fill-amber-300">余量旋转 90° 补位</text>
        <text x="12" y="124" className="fill-slate-600 font-mono text-[11px] dark:fill-slate-300">20列 × 1排 = +20箱/层</text>
        <text x="12" y="142" className="fill-slate-500 text-[10px] dark:fill-slate-400">7层合计 770 箱（+10%）</text>
      </g>
      <text x="24" y="230" className="fill-slate-500 text-[11px] dark:fill-slate-400">
        注：图中水平方向示意缩略列数，实际 40HQ 主区沿 1203 cm 长度可排 30 列 × 40 cm，补位区沿长度可排 20 列 × 60 cm。
      </text>
    </svg>
  )
}

export function AirVolumetricDecisionDiagram() {
  return (
    <svg viewBox="0 0 760 210" role="img" aria-label="空运与国际快递计费重判定及分泡计算流程图" className="h-auto w-full text-slate-900 dark:text-slate-100">
      <rect x="0" y="0" width="760" height="210" rx="8" className="fill-slate-50 dark:fill-slate-950/70" />
      <g transform="translate(20, 34)">
        <rect x="0" y="34" width="150" height="72" rx="6" className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-white/15" />
        <text x="75" y="62" textAnchor="middle" className="fill-slate-900 text-[12px] font-semibold dark:fill-white">1. 实测外箱与毛重</text>
        <text x="75" y="84" textAnchor="middle" className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400">L × W × H (cm) / GW</text>

        <line x1="150" y1="54" x2="196" y2="30" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="150" y1="86" x2="196" y2="110" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />

        <rect x="196" y="0" width="175" height="60" rx="6" className="fill-white stroke-amber-400/80 dark:fill-slate-900 dark:stroke-amber-400/40" />
        <text x="283" y="24" textAnchor="middle" className="fill-amber-700 text-[11px] font-semibold dark:fill-amber-300">商业快递 DHL/FedEx/UPS</text>
        <text x="283" y="44" textAnchor="middle" className="fill-slate-600 font-mono text-[11px] dark:fill-slate-300">体积重 = L×W×H ÷ 5000</text>

        <rect x="196" y="80" width="175" height="60" rx="6" className="fill-white stroke-emerald-500/80 dark:fill-slate-900 dark:stroke-teal-400/40" />
        <text x="283" y="104" textAnchor="middle" className="fill-emerald-700 text-[11px] font-semibold dark:fill-teal-300">机场空运 / 空派专线</text>
        <text x="283" y="124" textAnchor="middle" className="fill-slate-600 font-mono text-[11px] dark:fill-slate-300">体积重 = L×W×H ÷ 6000</text>

        <line x1="371" y1="30" x2="416" y2="70" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
        <line x1="371" y1="110" x2="416" y2="70" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />

        <rect x="416" y="34" width="142" height="72" rx="6" className="fill-emerald-700 dark:fill-teal-500" />
        <text x="487" y="62" textAnchor="middle" className="fill-white text-[12px] font-bold dark:fill-slate-950">2. 取大值计费</text>
        <text x="487" y="84" textAnchor="middle" className="fill-emerald-100 font-mono text-[10px] dark:fill-slate-900">max(实重, 体积重)</text>

        <line x1="558" y1="70" x2="588" y2="70" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />

        <rect x="588" y="34" width="132" height="72" rx="6" className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-white/15" />
        <text x="654" y="58" textAnchor="middle" className="fill-slate-900 text-[11px] font-semibold dark:fill-white">3. 抛货降本</text>
        <text x="654" y="76" textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">缩箱规 / 谈分泡</text>
        <text x="654" y="92" textAnchor="middle" className="fill-slate-500 text-[10px] dark:fill-slate-400">重抛混装出运</text>
      </g>
    </svg>
  )
}
