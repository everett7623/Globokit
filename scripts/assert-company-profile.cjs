const assert = require('node:assert/strict')
const { loadTypescriptModule } = require('./load-typescript-module.cjs')

const {
  EMPTY_COMPANY_PROFILE,
  hasSavedCompanyProfile,
  sanitizeCompanyProfile,
} = loadTypescriptModule('lib/company-profile.ts')

let count = 0
const equal = (a, b, msg) => { count += 1; assert.equal(a, b, msg) }
const deepEqual = (a, b, msg) => { count += 1; assert.deepEqual(a, b, msg) }

equal(hasSavedCompanyProfile(EMPTY_COMPANY_PROFILE), false, '空抬头不应判定为已保存')
deepEqual(sanitizeCompanyProfile(null), EMPTY_COMPANY_PROFILE, 'null 输入应安全返回空配置')
deepEqual(sanitizeCompanyProfile('bad'), EMPTY_COMPANY_PROFILE, '非对象输入应安全返回空配置')

const cleaned = sanitizeCompanyProfile({
  companyName: '  NINGBO ACME TRADING CO., LTD.  ',
  address: '  No. 18 Port Ave  ',
  tel: '+86 574 8888',
  email: 'sales@acme.example',
  defaultPortOfLoading: 'Ningbo, China',
  bankDetails: 'BANK OF CHINA',
  defaultMarkPrefix: 'ACME',
})
equal(cleaned.companyName, 'NINGBO ACME TRADING CO., LTD.', '应自动裁剪首尾空白')
equal(cleaned.defaultMarkPrefix, 'ACME', '应保留主唛前缀')
equal(hasSavedCompanyProfile(cleaned), true, '非空抬头应判定为已保存')

const truncated = sanitizeCompanyProfile({
  companyName: 'A'.repeat(300),
  defaultMarkPrefix: 'B'.repeat(100),
})
equal(truncated.companyName.length, 160, '公司名应按上限 160 截断')
equal(truncated.defaultMarkPrefix.length, 60, '主唛前缀应按上限 60 截断')

console.log(`公司抬头本地记忆：${count} 条定向断言通过`)
