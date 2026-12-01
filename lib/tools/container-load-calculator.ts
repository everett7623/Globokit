// 名称: 装柜/箱规计算逻辑
// 描述: 支持单一朝向、余量空间旋转混摆、不可倒置约束、装柜间隙与门高校验的整柜装载测算
// 路径: Globokit/lib/tools/container-load-calculator.ts
// 作者: everettlabs
// 更新时间: 2026-12-01

export type ContainerType = '20GP' | '40GP' | '40HQ' | '45HQ'

export interface ContainerSpec {
  type: ContainerType
  name: string
  lengthCm: number
  widthCm: number
  heightCm: number
  doorWidthCm: number
  doorHeightCm: number
  volumeCbm: number
  maxPayloadKg: number
}

export interface CartonInputs {
  lengthCm: number
  widthCm: number
  heightCm: number
  grossWeightKg: number
  quantity: number
  containerType: ContainerType
  keepUpright?: boolean
  allowMixedOrientation?: boolean
  clearanceCm?: number
}

export interface LoadingOrientation {
  lengthCm: number
  widthCm: number
  heightCm: number
  countLength: number
  countWidth: number
  countHeight: number
  cartons: number
}

export interface MixedFillDetail {
  enabled: boolean
  extraCartons: number
  primaryCartons: number
  strategy: 'none' | 'width-residual' | 'length-residual'
  note: string
}

export interface LoadingResult {
  fitsContainer: boolean
  container: ContainerSpec
  cartonCbm: number
  totalCbm: number
  totalWeightKg: number
  bestOrientation: LoadingOrientation
  mixedFill: MixedFillDetail
  maxByGeometry: number
  maxByWeight: number
  maxCartonsPerContainer: number
  requiredContainers: number
  lastContainerCartons: number
  singleContainerVolumeUtilizationPercent: number
  volumeUtilizationPercent: number
  weightUtilizationPercent: number
  limitingFactor: 'volume' | 'weight' | 'dimensions'
  doorHeightWarning: boolean
}

export const CONTAINER_SPECS: Record<ContainerType, ContainerSpec> = {
  '20GP': {
    type: '20GP',
    name: '20GP 普柜',
    lengthCm: 589,
    widthCm: 235,
    heightCm: 239,
    doorWidthCm: 234,
    doorHeightCm: 228,
    volumeCbm: 33.1,
    maxPayloadKg: 28200,
  },
  '40GP': {
    type: '40GP',
    name: '40GP 普柜',
    lengthCm: 1203,
    widthCm: 235,
    heightCm: 239,
    doorWidthCm: 234,
    doorHeightCm: 228,
    volumeCbm: 67.7,
    maxPayloadKg: 26700,
  },
  '40HQ': {
    type: '40HQ',
    name: '40HQ 高柜',
    lengthCm: 1203,
    widthCm: 235,
    heightCm: 269,
    doorWidthCm: 234,
    doorHeightCm: 258,
    volumeCbm: 76.3,
    maxPayloadKg: 26500,
  },
  '45HQ': {
    type: '45HQ',
    name: '45HQ 高柜',
    lengthCm: 1356,
    widthCm: 235,
    heightCm: 269,
    doorWidthCm: 234,
    doorHeightCm: 258,
    volumeCbm: 86,
    maxPayloadKg: 27600,
  },
}

export const DEFAULT_CARTON_INPUTS: CartonInputs = {
  lengthCm: 60,
  widthCm: 40,
  heightCm: 35,
  grossWeightKg: 12,
  quantity: 1200,
  containerType: '40HQ',
  keepUpright: false,
  allowMixedOrientation: true,
  clearanceCm: 0,
}

const EPSILON = 1e-9

function safePositiveNumber(value: number, fallback = 0.01) {
  return Number.isFinite(value) && value > 0 ? value : fallback
}

function safeNonNegativeNumber(value: number | undefined, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback
}

function floorFit(space: number, size: number): number {
  if (space <= 0 || size <= 0) return 0
  return Math.floor(space / size + EPSILON)
}

function round(value: number, digits = 2) {
  const factor = 10 ** digits
  return Math.round((value + Number.EPSILON) * factor) / factor
}

function uniqueOrientations(lengthCm: number, widthCm: number, heightCm: number, keepUpright: boolean) {
  const dimensions = keepUpright
    ? [
        [lengthCm, widthCm, heightCm],
        [widthCm, lengthCm, heightCm],
      ]
    : [
        [lengthCm, widthCm, heightCm],
        [lengthCm, heightCm, widthCm],
        [widthCm, lengthCm, heightCm],
        [widthCm, heightCm, lengthCm],
        [heightCm, lengthCm, widthCm],
        [heightCm, widthCm, lengthCm],
      ]

  return Array.from(new Map(dimensions.map((items) => [items.join('x'), items])).values())
}

interface CandidatePlan {
  orientation: LoadingOrientation
  mixedFill: MixedFillDetail
  totalCartons: number
}

function evaluateOrientation(
  effL: number,
  effW: number,
  effH: number,
  container: ContainerSpec,
  allowMixed: boolean
): CandidatePlan {
  const countLength = floorFit(container.lengthCm, effL)
  const countWidth = floorFit(container.widthCm, effW)
  const countHeight = floorFit(container.heightCm, effH)
  const primaryPerLayer = countLength * countWidth
  const primaryCartons = primaryPerLayer * countHeight

  const orientation: LoadingOrientation = {
    lengthCm: effL,
    widthCm: effW,
    heightCm: effH,
    countLength,
    countWidth,
    countHeight,
    cartons: primaryCartons,
  }

  let bestMixed: MixedFillDetail = {
    enabled: false,
    extraCartons: 0,
    primaryCartons,
    strategy: 'none',
    note: '单一朝向整齐码放',
  }

  // 在同层高度不变的前提下，评估横向（宽余量）或纵向（长余量）旋转 90° 补位
  if (allowMixed && countHeight > 0 && effL !== effW) {
    const remWidth = container.widthCm - countWidth * effW
    const extraWidthPerLayer = floorFit(container.lengthCm, effW) * floorFit(remWidth, effL)
    const extraWidthTotal = extraWidthPerLayer * countHeight

    const remLength = container.lengthCm - countLength * effL
    const extraLengthPerLayer = floorFit(remLength, effW) * floorFit(container.widthCm, effL)
    const extraLengthTotal = extraLengthPerLayer * countHeight

    if (extraWidthTotal >= extraLengthTotal && extraWidthTotal > 0) {
      bestMixed = {
        enabled: true,
        extraCartons: extraWidthTotal,
        primaryCartons,
        strategy: 'width-residual',
        note: `宽边剩余 ${round(remWidth, 1)} cm 旋转 90° 补位，每层多装 ${extraWidthPerLayer} 箱（共 +${extraWidthTotal} 箱）`,
      }
    } else if (extraLengthTotal > 0) {
      bestMixed = {
        enabled: true,
        extraCartons: extraLengthTotal,
        primaryCartons,
        strategy: 'length-residual',
        note: `长边剩余 ${round(remLength, 1)} cm 旋转 90° 补位，每层多装 ${extraLengthPerLayer} 箱（共 +${extraLengthTotal} 箱）`,
      }
    }
  }

  return {
    orientation,
    mixedFill: bestMixed,
    totalCartons: primaryCartons + bestMixed.extraCartons,
  }
}

export function calculateContainerLoad(inputs: CartonInputs): LoadingResult {
  const container = CONTAINER_SPECS[inputs.containerType] || CONTAINER_SPECS['40HQ']
  const lengthCm = safePositiveNumber(inputs.lengthCm)
  const widthCm = safePositiveNumber(inputs.widthCm)
  const heightCm = safePositiveNumber(inputs.heightCm)
  const grossWeightKg = safePositiveNumber(inputs.grossWeightKg)
  const quantity = Math.max(1, Math.floor(safePositiveNumber(inputs.quantity, 1)))
  const keepUpright = Boolean(inputs.keepUpright)
  const allowMixed = inputs.allowMixedOrientation !== false
  const clearanceCm = Math.min(5, safeNonNegativeNumber(inputs.clearanceCm, 0))

  const cartonCbm = (lengthCm * widthCm * heightCm) / 1_000_000
  const totalCbm = cartonCbm * quantity
  const totalWeightKg = grossWeightKg * quantity

  const plans = uniqueOrientations(lengthCm, widthCm, heightCm, keepUpright)
    .map(([l, w, h]) => evaluateOrientation(l + clearanceCm, w + clearanceCm, h + clearanceCm, container, allowMixed))
    .map((plan) => ({
      ...plan,
      orientation: {
        ...plan.orientation,
        lengthCm: round(plan.orientation.lengthCm - clearanceCm, 2),
        widthCm: round(plan.orientation.widthCm - clearanceCm, 2),
        heightCm: round(plan.orientation.heightCm - clearanceCm, 2),
      },
    }))

  const bestPlan = plans.reduce<CandidatePlan>(
    (best, current) => (current.totalCartons > best.totalCartons ? current : best),
    plans[0]
  )

  const doorHeightWarning = bestPlan.orientation.heightCm > container.doorHeightCm
  const maxByGeometry = doorHeightWarning ? 0 : bestPlan.totalCartons
  const fitsContainer = maxByGeometry > 0
  const maxByWeight = Math.max(0, floorFit(container.maxPayloadKg, grossWeightKg))
  const maxCartonsPerContainer = fitsContainer ? Math.min(maxByGeometry, maxByWeight) : 0
  const requiredContainers = maxCartonsPerContainer > 0 ? Math.ceil(quantity / maxCartonsPerContainer) : 0
  const lastContainerCartons = maxCartonsPerContainer > 0
    ? quantity % maxCartonsPerContainer || maxCartonsPerContainer
    : 0
  const totalContainerVolume = container.volumeCbm * requiredContainers
  const totalPayload = container.maxPayloadKg * requiredContainers
  const singleContainerVolumeUtilizationPercent = maxCartonsPerContainer > 0
    ? round((maxCartonsPerContainer * cartonCbm) / container.volumeCbm * 100, 1)
    : 0

  return {
    container,
    fitsContainer,
    cartonCbm: round(cartonCbm, 4),
    totalCbm: round(totalCbm),
    totalWeightKg: round(totalWeightKg),
    bestOrientation: bestPlan.orientation,
    mixedFill: bestPlan.mixedFill,
    maxByGeometry,
    maxByWeight,
    maxCartonsPerContainer,
    requiredContainers,
    lastContainerCartons,
    singleContainerVolumeUtilizationPercent,
    volumeUtilizationPercent: totalContainerVolume > 0 ? round((totalCbm / totalContainerVolume) * 100, 1) : 0,
    weightUtilizationPercent: totalPayload > 0 ? round((totalWeightKg / totalPayload) * 100, 1) : 0,
    limitingFactor: !fitsContainer ? 'dimensions' : maxByWeight < maxByGeometry ? 'weight' : 'volume',
    doorHeightWarning,
  }
}
