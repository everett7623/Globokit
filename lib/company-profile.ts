// 名称: 单证公司抬头本地记忆存储
// 描述: 在浏览器 localStorage 中保存常用外贸单证卖方抬头与起运港信息，供发票/装箱单/唛头复用，支持 useSyncExternalStore
// 路径: Globokit/lib/company-profile.ts
// 作者: everettlabs
// 更新时间: 2026-12-01

export const COMPANY_PROFILE_STORAGE_KEY = 'globokit-company-profile'
const CHANGE_EVENT = 'globokit-company-profile-change'

export interface CompanyProfile {
  companyName: string
  address: string
  tel: string
  email: string
  defaultPortOfLoading: string
  bankDetails: string
  defaultMarkPrefix: string
}

export const EMPTY_COMPANY_PROFILE: CompanyProfile = {
  companyName: '',
  address: '',
  tel: '',
  email: '',
  defaultPortOfLoading: '',
  bankDetails: '',
  defaultMarkPrefix: '',
}

let cachedRaw: string | null = null
let cachedProfile: CompanyProfile = EMPTY_COMPANY_PROFILE

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

export function sanitizeCompanyProfile(input: unknown): CompanyProfile {
  if (!input || typeof input !== 'object') return EMPTY_COMPANY_PROFILE
  const record = input as Record<string, unknown>
  return {
    companyName: cleanString(record.companyName, 160),
    address: cleanString(record.address, 300),
    tel: cleanString(record.tel, 60),
    email: cleanString(record.email, 120),
    defaultPortOfLoading: cleanString(record.defaultPortOfLoading, 120),
    bankDetails: cleanString(record.bankDetails, 240),
    defaultMarkPrefix: cleanString(record.defaultMarkPrefix, 60),
  }
}

export function hasSavedCompanyProfile(profile: CompanyProfile): boolean {
  return Boolean(
    profile.companyName ||
    profile.address ||
    profile.tel ||
    profile.email ||
    profile.defaultPortOfLoading ||
    profile.bankDetails ||
    profile.defaultMarkPrefix
  )
}

export function getCompanyProfileServerSnapshot(): CompanyProfile {
  return EMPTY_COMPANY_PROFILE
}

export function readCompanyProfile(): CompanyProfile {
  if (typeof window === 'undefined') return EMPTY_COMPANY_PROFILE
  try {
    const raw = window.localStorage.getItem(COMPANY_PROFILE_STORAGE_KEY)
    if (raw === cachedRaw) return cachedProfile
    cachedRaw = raw
    if (!raw) {
      cachedProfile = EMPTY_COMPANY_PROFILE
      return cachedProfile
    }
    cachedProfile = sanitizeCompanyProfile(JSON.parse(raw))
    return cachedProfile
  } catch {
    return EMPTY_COMPANY_PROFILE
  }
}

export function subscribeCompanyProfile(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const handler = () => listener()
  window.addEventListener(CHANGE_EVENT, handler)
  window.addEventListener('storage', handler)
  return () => {
    window.removeEventListener(CHANGE_EVENT, handler)
    window.removeEventListener('storage', handler)
  }
}

export function saveCompanyProfile(patch: Partial<CompanyProfile>): CompanyProfile {
  const merged = sanitizeCompanyProfile({ ...readCompanyProfile(), ...patch })
  if (typeof window === 'undefined') return merged
  try {
    const raw = JSON.stringify(merged)
    window.localStorage.setItem(COMPANY_PROFILE_STORAGE_KEY, raw)
    cachedRaw = raw
    cachedProfile = merged
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // 隐私模式或配额受限时静默跳过
  }
  return merged
}

export function clearCompanyProfile(): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(COMPANY_PROFILE_STORAGE_KEY)
    cachedRaw = null
    cachedProfile = EMPTY_COMPANY_PROFILE
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // 忽略存储限制
  }
}
