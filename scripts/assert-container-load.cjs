const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const { calculateContainerLoad, DEFAULT_CARTON_INPUTS } = loadTypescriptModule('lib/tools/container-load-calculator.ts')

let count = 0
const equal = (a, b, msg) => { count += 1; assert.equal(a, b, msg) }
const ok = (v, msg) => { count += 1; assert.ok(v, msg) }

// 1) 经典案例 60x40x35 装 40HQ（保持竖直 + 允许混摆）
// 主区 40 沿长 (30列) x 60 沿宽 (3排) x 35 沿高 (7层) = 630 箱
// 宽边余 235-180=55cm，可转 90° 放 60 沿长 (20列) x 40 沿宽 (1排) x 7层 = +140 箱，合计 770 箱
const uprightMixed = calculateContainerLoad({
  ...DEFAULT_CARTON_INPUTS,
  keepUpright: true,
  allowMixedOrientation: true,
  clearanceCm: 0,
})
equal(uprightMixed.maxByGeometry, 770, '60x40x35 保持竖直+混摆应装 770 箱')
equal(uprightMixed.mixedFill.enabled, true, '应触发宽边余量混摆')
equal(uprightMixed.mixedFill.extraCartons, 140, '宽边混摆应多装 140 箱')
ok(uprightMixed.singleContainerVolumeUtilizationPercent > 84, '单柜满载体积利用率应高于 84%')

// 2) 关闭混摆时的单一朝向对比（保持竖直）
const uprightSingle = calculateContainerLoad({
  ...DEFAULT_CARTON_INPUTS,
  keepUpright: true,
  allowMixedOrientation: false,
  clearanceCm: 0,
})
equal(uprightSingle.maxByGeometry, 700, '60x40x35 保持竖直单一朝向应装 700 箱')
equal(uprightSingle.mixedFill.enabled, false, '关闭混摆时不应触发补位')

// 3) 纸箱膨胀间隙 1cm 会导致有效尺寸增加，装载量应严格下降
const withClearance = calculateContainerLoad({
  ...DEFAULT_CARTON_INPUTS,
  keepUpright: true,
  allowMixedOrientation: true,
  clearanceCm: 1,
})
ok(withClearance.maxByGeometry < uprightMixed.maxByGeometry, '增加 1cm 纸箱膨胀间隙后装载量应下降')

// 4) 门高限制校验：高度 260cm > 40HQ 门高 258cm，若保持竖直则无法搬入
const tooTallForDoor = calculateContainerLoad({
  lengthCm: 100,
  widthCm: 100,
  heightCm: 260,
  grossWeightKg: 50,
  quantity: 5,
  containerType: '40HQ',
  keepUpright: true,
})
equal(tooTallForDoor.doorHeightWarning, true, '超过门高 258cm 且保持竖直应触发门高告警')
equal(tooTallForDoor.fitsContainer, false, '超过门高应判定无法装入')

// 5) 重量限制场景：重货在 20GP 应被 28200kg 限制
const heavyCargo = calculateContainerLoad({
  lengthCm: 40,
  widthCm: 30,
  heightCm: 30,
  grossWeightKg: 50,
  quantity: 700,
  containerType: '20GP',
})
equal(heavyCargo.maxByWeight, 564, '28200 / 50 = 564 箱')
equal(heavyCargo.limitingFactor, 'weight', '重货应由重量限制')
equal(heavyCargo.requiredContainers, 2, '700 箱应需 2 个 20GP')
equal(heavyCargo.lastContainerCartons, 136, '末柜应为 136 箱')

// 6) 浮点精确边界：235 / 47 = 5，不应因浮点误差变成 4
const exactFit = calculateContainerLoad({
  lengthCm: 58.9,
  widthCm: 47,
  heightCm: 47.8,
  grossWeightKg: 5,
  quantity: 250,
  containerType: '20GP',
  keepUpright: true,
  allowMixedOrientation: false,
})
equal(exactFit.bestOrientation.countLength, 10, '589 / 58.9 = 10')
equal(exactFit.bestOrientation.countWidth, 5, '235 / 47 = 5')
equal(exactFit.bestOrientation.countHeight, 5, '239 / 47.8 = 5')
equal(exactFit.maxByGeometry, 250, '精确整除应装 250 箱')

// 7) 小批量订单应区分单柜满载利用率与本批订单利用率
const smallBatch = calculateContainerLoad({
  ...DEFAULT_CARTON_INPUTS,
  quantity: 100,
  keepUpright: true,
})
equal(smallBatch.requiredContainers, 1, '100 箱只需 1 柜')
ok(smallBatch.singleContainerVolumeUtilizationPercent > 80, '单柜满载利用率应反映箱规本身')
ok(smallBatch.volumeUtilizationPercent < 15, '本批 100 箱订单利用率应约 11%')

console.log(`装柜/箱规计算器：${count} 条定向断言通过`)
