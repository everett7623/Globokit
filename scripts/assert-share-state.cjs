const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const { buildShareUrl, decodeShareQuery, encodeShareQuery } = loadTypescriptModule('lib/tools/share-state.ts')

const defaults = {
  lengthCm: '60',
  widthCm: '40',
  containerType: '40HQ',
  keepUpright: false,
}

const schema = {
  lengthCm: { param: 'l', kind: 'number-string' },
  widthCm: { param: 'w', kind: 'number-string' },
  containerType: { param: 'c', kind: 'enum', allowedValues: ['20GP', '40GP', '40HQ', '45HQ'] },
  keepUpright: { param: 'up', kind: 'boolean' },
}

let count = 0
const equal = (a, b, msg) => { count += 1; assert.equal(a, b, msg) }
const deepEqual = (a, b, msg) => { count += 1; assert.deepEqual(a, b, msg) }

// 1) 与默认值完全一致时生成空 query
equal(encodeShareQuery(defaults, defaults, schema), '', '默认值不产生冗余 query 参数')

// 2) 仅编码差量字段并可无损往返解码
const custom = { lengthCm: '58.5', widthCm: '40', containerType: '20GP', keepUpright: true }
const query = encodeShareQuery(custom, defaults, schema)
equal(query, 'l=58.5&c=20GP&up=1', '仅编码与默认值不同的字段')

const decoded = decodeShareQuery(new URLSearchParams(query), defaults, schema)
equal(decoded.hasSharedParams, true, '应标记已载入分享参数')
deepEqual(decoded.state, custom, '解码后应与原状态完全一致')

// 3) 非法枚举与注入文本应安全回退默认值
const malicious = new URLSearchParams('l=<script>&c=INVALID&up=yes&unknown=123')
const safe = decodeShareQuery(malicious, defaults, schema)
equal(safe.hasSharedParams, false, '全部非法参数时不应标记有效分享')
deepEqual(safe.state, defaults, '非法参数应安全回退至默认值')

// 4) buildShareUrl 组装完整地址
equal(
  buildShareUrl('/tools/container-load-calculator', custom, defaults, schema, 'https://globokit.com'),
  'https://globokit.com/tools/container-load-calculator?l=58.5&c=20GP&up=1',
  '完整分享 URL 应包含规范路径与差量参数'
)

console.log(`分享链接编解码：${count} 条定向断言通过`)
