// 名称: 外贸跟单关键节点倒排计划算法
// 描述: 基于目标开船日（ETD）或到港日（ETA）倒推收定金、产前样确认、大货完工、验货、装柜与截关时间轴，全 UTC 日历计算防时区漂移
// 路径: Globokit/lib/tools/order-milestone-planner.ts
// 作者: everettlabs
// 更新时间: 2026-12-30

export type MilestoneAnchorType = 'etd' | 'eta'

export interface MilestonePlanInput {
  orderLabel: string
  anchorType: MilestoneAnchorType
  targetDate: string
  transitDays: number
  customsCutOffDays: number
  stuffingLeadDays: number
  inspectionDays: number
  productionDays: number
  preProductionDays: number
  skipWeekends: boolean
}

export interface OrderMilestone {
  id: string
  date: string
  weekday: string
  title: string
  owner: '客户 / 业务' | '工厂 / 生产' | '质检 / 跟单' | '货代 / 报关'
  note: string
  daysBeforeEtd: number
}

export interface MilestonePlanResult {
  orderLabel: string
  etdDate: string
  etaDate: string | null
  startDate: string
  totalSpanDays: number
  milestones: OrderMilestone[]
  markdown: string
}

const WEEKDAY_CN = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'] as const
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export const DEFAULT_MILESTONE_INPUT: MilestonePlanInput = {
  orderLabel: 'PO-2027-018',
  anchorType: 'etd',
  targetDate: '2027-03-15',
  transitDays: 28,
  customsCutOffDays: 3,
  stuffingLeadDays: 2,
  inspectionDays: 3,
  productionDays: 25,
  preProductionDays: 7,
  skipWeekends: true,
}

function parseIsoUtc(iso: string): number {
  if (!ISO_DATE_RE.test(iso)) {
    throw new Error('目标日期格式必须为 YYYY-MM-DD')
  }
  const [y, m, d] = iso.split('-').map(Number)
  const utc = Date.UTC(y, m - 1, d)
  const verify = new Date(utc)
  if (verify.getUTCFullYear() !== y || verify.getUTCMonth() + 1 !== m || verify.getUTCDate() !== d) {
    throw new Error('请输入有效的日历日期')
  }
  return utc
}

function formatIsoUtc(utcMs: number): string {
  const dt = new Date(utcMs)
  const y = dt.getUTCFullYear()
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const d = String(dt.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function getWeekdayCn(utcMs: number): string {
  return WEEKDAY_CN[new Date(utcMs).getUTCDay()]
}

function moveEarlierOffWeekend(utcMs: number): number {
  let cursor = utcMs
  while (true) {
    const day = new Date(cursor).getUTCDay()
    if (day !== 0 && day !== 6) return cursor
    cursor -= 86_400_000
  }
}

function validateNonNegativeInt(value: number, label: string, max: number): void {
  if (!Number.isInteger(value) || value < 0 || value > max) {
    throw new Error(`${label}需为 0–${max} 之间的整数天`)
  }
}

export function buildOrderMilestonePlan(input: MilestonePlanInput): MilestonePlanResult {
  const targetUtc = parseIsoUtc(input.targetDate.trim())
  validateNonNegativeInt(input.transitDays, '海/空运在途天数', 120)
  validateNonNegativeInt(input.customsCutOffDays, '截关提前天数', 14)
  validateNonNegativeInt(input.stuffingLeadDays, '装柜/送仓缓冲', 14)
  validateNonNegativeInt(input.inspectionDays, '验货与整改缓冲', 21)
  validateNonNegativeInt(input.productionDays, '大货生产周期', 180)
  validateNonNegativeInt(input.preProductionDays, '产前样/包材确认周期', 60)

  const DAY = 86_400_000
  const etdUtc = input.anchorType === 'eta' ? targetUtc - input.transitDays * DAY : targetUtc
  const etaUtc = input.anchorType === 'eta' ? targetUtc : null

  const adjustWorkday = (utcMs: number) => (input.skipWeekends ? moveEarlierOffWeekend(utcMs) : utcMs)

  const cutOffUtc = adjustWorkday(etdUtc - input.customsCutOffDays * DAY)
  const stuffingUtc = adjustWorkday(cutOffUtc - input.stuffingLeadDays * DAY)
  const inspectionUtc = adjustWorkday(stuffingUtc - input.inspectionDays * DAY)
  const productionDoneUtc = inspectionUtc
  const preProdDoneUtc = adjustWorkday(productionDoneUtc - input.productionDays * DAY)
  const depositStartUtc = adjustWorkday(preProdDoneUtc - input.preProductionDays * DAY)

  const makeItem = (
    id: string,
    utcMs: number,
    title: string,
    owner: OrderMilestone['owner'],
    note: string
  ): OrderMilestone => ({
    id,
    date: formatIsoUtc(utcMs),
    weekday: getWeekdayCn(utcMs),
    title,
    owner,
    note,
    daysBeforeEtd: Math.round((etdUtc - utcMs) / DAY),
  })

  const milestones: OrderMilestone[] = [
    makeItem('deposit', depositStartUtc, '最晚收定金并下达采购排产', '客户 / 业务', '确认 PI 签回、定金到账，锁定原料与产线排期'),
    makeItem('pre-prod', preProdDoneUtc, '产前样、包装与外箱唛头确认', '客户 / 业务', '书面确认大货产前样、彩盒文件、条码及外箱唛头'),
    makeItem('prod-done', productionDoneUtc, '大货完工并具备验货条件', '工厂 / 生产', '完成至少 80% 成品包装，备好装箱明细与重量体积'),
    makeItem('inspection', inspectionUtc, '出货前验货（PSI）与整改闭环', '质检 / 跟单', '执行 AQL 抽检，留出返工/补货与核对单证缓冲'),
    makeItem('stuffing', stuffingUtc, '拖车装柜 / 送货进港入仓', '货代 / 报关', '核对封条号、集装箱号、监装拍照并提交 VGM'),
    makeItem('cutoff', cutOffUtc, '截关 / 截单 / 报关放行', '货代 / 报关', '提交 CI/PL/报关要素与提单补料（SI），确认放行'),
    makeItem('etd', etdUtc, '预计开船 / 起运日（ETD）', '货代 / 报关', '核对提单草稿并跟进开船通知，准备催收尾款'),
  ]

  if (etaUtc !== null) {
    milestones.push(
      makeItem('eta', etaUtc, '预计目的港到货日（ETA）', '客户 / 业务', `按在途 ${input.transitDays} 天推算，提前 5–7 天寄正本单据或安排电放`)
    )
  }

  const startDate = formatIsoUtc(depositStartUtc)
  const endUtc = etaUtc ?? etdUtc
  const totalSpanDays = Math.round((endUtc - depositStartUtc) / DAY)
  const label = input.orderLabel.trim() || '外贸订单'

  const mdLines = [
    `# ${label} 跟单关键节点倒排计划`,
    '',
    `> 锚点：${input.anchorType === 'eta' ? `目标到港 ETA ${formatIsoUtc(endUtc)}（在途 ${input.transitDays} 天）` : `目标开船 ETD ${formatIsoUtc(etdUtc)}`}｜最晚启动：${startDate}｜总跨度：${totalSpanDays} 天`,
    '',
    '| 日期 | 星期 | 关键节点 | 责任方 | 距 ETD | 执行要点 |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
    ...milestones.map((m) => {
      const offset = m.daysBeforeEtd === 0 ? 'ETD 当日' : m.daysBeforeEtd > 0 ? `提前 ${m.daysBeforeEtd} 天` : `开船后 ${Math.abs(m.daysBeforeEtd)} 天`
      return `| ${m.date} | ${m.weekday} | ${m.title} | ${m.owner} | ${offset} | ${m.note} |`
    }),
  ]

  return {
    orderLabel: label,
    etdDate: formatIsoUtc(etdUtc),
    etaDate: etaUtc ? formatIsoUtc(etaUtc) : null,
    startDate,
    totalSpanDays,
    milestones,
    markdown: mdLines.join('\n'),
  }
}
