// 名称: 集装箱装柜与 CBM 实操指南
// 描述: 20GP/40GP/40HQ/45HQ 柜型内径、CBM 换算公式、混摆补位与重抛货决策指南
// 路径: Globokit/lib/guides/articles/container-loading-cbm-guide.ts
// 作者: everettlabs
// 更新时间: 2026-12-01

import type { TradeGuide } from '../types'

export const containerLoadingCbmGuide: TradeGuide = {
  slug: 'container-loading-cbm-guide',
  title: '20GP / 40GP / 40HQ 装柜与 CBM 计算实操指南',
  shortTitle: '装柜与 CBM 计算指南',
  enTitle: 'Container Loading & CBM Calculation Guide',
  category: '物流与装柜',
  summary: '掌握单箱 CBM 公式、四种主流柜型内径与实装容积、宽边余量旋转混摆技巧以及纸箱膨胀间隙预留，避免爆柜或浪费柜容。',
  seoTitle: '20GP/40GP/40HQ 装柜与 CBM 怎么算？尺寸表与实操指南 | Globokit',
  seoDescription: '外贸装柜实操手册：20GP/40GP/40HQ/45HQ 内尺寸、门高与理论/实装 CBM 对比表，附 CBM 计算公式、混摆补位技巧与在线装柜计算器。',
  keywords: ['装柜计算', 'CBM怎么算', '20GP能装多少方', '40HQ内尺寸', '集装箱装柜技巧'],
  readingMinutes: 5,
  updatedAt: '2026-12-01',
  keyTakeaways: [
    '理论容积 ≠ 实际可装方数：20GP 常规实装 26–28 CBM，40HQ 常规实装 65–68 CBM。',
    '单向摆放常浪费 10%–15% 空间，利用宽边或长边余量旋转 90° 混摆可显著提高单柜箱数。',
    '纸箱装货后会有 0.5–1 cm 鼓包，正式订舱前务必按 1 cm 安全间隙复核，并确认箱高不超过柜门高度。',
  ],
  toolSlugs: [
    'container-load-calculator',
    'pallet-load-calculator',
    'packaging-plan-comparison',
    'ocean-freight-calculator',
  ],
  sections: [
    {
      id: 'cbm-formulas',
      title: '一、CBM 体积与装柜核心公式',
      paragraphs: [
        'CBM（Cubic Meter，立方米）是海运拼箱（LCL）计费和整柜（FCL）选柜的基础单位。测量尺寸时务必按外箱最外缘的厘米（cm）或米（m）实测值计算。',
      ],
      formulas: [
        {
          label: '单箱体积（cm 转 CBM）',
          expression: '单箱 CBM = 长(cm) × 宽(cm) × 高(cm) ÷ 1,000,000',
          note: '例：60 × 40 × 35 cm 的外箱，单箱体积 = 0.084 CBM。',
        },
        {
          label: '重货载重上限箱数',
          expression: '按重量最多可装 = floor(集装箱最大载重 kg ÷ 单箱毛重 kg)',
          note: '单箱毛重偏大时（如五金、瓷砖、化工品），往往在体积未满前就先触发限重。',
        },
        {
          label: '单柜满载体积利用率',
          expression: '单柜满载利用率 = (单柜最多可装箱数 × 单箱 CBM) ÷ 柜型理论容积 × 100%',
          note: '常规纸箱装柜单柜满载率达到 82%–90% 即属于较优箱规。',
        },
      ],
    },
    {
      id: 'container-specs-table',
      title: '二、20GP / 40GP / 40HQ / 45HQ 柜型参数与实装参考表',
      paragraphs: [
        '订舱选柜时除了看理论容积，还要重点核对「门框高度」与「道路限重」。40HQ 虽然内高 269 cm，但门高仅 258 cm，超高的托盘或设备必须按门高核算。',
      ],
      table: {
        title: '主流海运集装箱尺寸与常规实装参考',
        headers: ['柜型', '常见内尺寸 (cm)', '门高 (cm)', '理论容积', '常规实装 CBM', 'ISO 最大载重'],
        rows: [
          ['20GP 普柜', '589 × 235 × 239', '228', '33.1 CBM', '26–28 CBM', '28,200 kg（重货优选）'],
          ['40GP 普柜', '1203 × 235 × 239', '228', '67.7 CBM', '55–58 CBM', '26,700 kg'],
          ['40HQ 高柜', '1203 × 235 × 269', '258', '76.3 CBM', '65–68 CBM', '26,500 kg（抛货主力）'],
          ['45HQ 高柜', '1356 × 235 × 269', '258', '86.0 CBM', '75–78 CBM', '27,600 kg'],
        ],
        caption: '不同船公司与箱东的箱体内径存在 1–3 cm 差异，美国内陆及部分欧洲港口存在更严格的公路轴重限制，重货订舱前需与货代确认。',
      },
    },
    {
      id: 'optimization-tips',
      title: '三、如何避免爆柜与提升装柜率？',
      paragraphs: [
        '实操中经常出现“算出来能装 770 箱，现场装到 730 箱就关不上门”的情况，通常由以下 4 个原因导致：',
      ],
      bullets: [
        '用余量旋转 90° 混摆代替死板单向摆：例如 60×40×35 cm 装 40HQ，若宽 235 cm 放 3 排 60 cm（占 180 cm），剩余 55 cm 刚好可以旋转 90° 竖塞 1 排 40 cm，单柜可从 700 箱提升至 770 箱。',
        '区分「保持竖直（THIS SIDE UP）」与「可侧放」：液体、易碎品或承压方向固定的包装不可倒置，测算时必须勾选「保持竖直」。',
        '预留 1 cm 纸箱膨胀间隙：软包、纺织品或满装重箱鼓包后每排累计会多占 5–10 cm，测算时切到「1 cm 常规纸箱膨胀」可大幅降低爆柜风险。',
        '重货优先 20GP、轻抛货优先 40HQ：当单立方毛重超过 400 kg/CBM 时优先评估 20GP；低于 350 kg/CBM 时 40HQ 单位 CBM 海运费通常更低。',
      ],
    },
  ],
  faqs: [
    {
      question: '15 CBM 以上的货应该走海运拼箱（LCL）还是直接包 20GP 整柜？',
      answer: '通常 15–18 CBM 是拼箱与 20GP 整柜的临界点。虽然 20GP 可装 28 CBM，但拼箱目的港拆箱费（CISF/DDC）高昂，货量超过 15 CBM 时整柜总成本和安全性往往优于拼箱。',
    },
    {
      question: '托盘出货（打托）会损失多少装柜空间？',
      answer: '打托后会损失托盘本身高度（约 14–15 cm）及托盘间的叉车操作缝隙，通常比散装纸箱少装 15%–25%。建议先用托盘装载计算器核对每托高度是否低于柜门高度。',
    },
    {
      question: '为什么装柜计算器要区分「单柜满载利用率」和「本批订单利用率」？',
      answer: '单柜满载利用率反映当前箱规与该柜型的空间匹配程度（适合优化包装尺寸）；本批订单利用率反映你这票货实际填满了多少柜容（适合决定是否加单凑整柜或改走拼箱）。',
    },
  ],
}
