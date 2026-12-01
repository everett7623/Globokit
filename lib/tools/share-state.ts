// 名称: 计算器分享链接 URL 参数编解码工具
// 描述: 将计算器表单偏离默认值的字段安全编码为紧凑的 URL Query 参数，并支持严格白名单校验还原
// 路径: Globokit/lib/tools/share-state.ts
// 作者: everettlabs
// 更新时间: 2026-12-01

export type ShareFieldKind = 'number-string' | 'enum' | 'boolean'

export interface ShareFieldRule<TValue = string | boolean> {
  param: string
  kind: ShareFieldKind
  allowedValues?: readonly TValue[]
  maxLength?: number
}

export type ShareSchema<TState extends Record<string, string | boolean>> = {
  [K in keyof TState]: ShareFieldRule<TState[K]>
}

export interface DecodedShareResult<TState> {
  state: TState
  hasSharedParams: boolean
}

const NUMBER_STRING_PATTERN = /^-?\d+(?:\.\d{0,6})?$/

function sanitizeNumberString(raw: string, maxLength: number): string | null {
  const trimmed = raw.trim()
  if (!trimmed || trimmed.length > maxLength) return null
  return NUMBER_STRING_PATTERN.test(trimmed) ? trimmed : null
}

export function encodeShareQuery<TState extends Record<string, string | boolean>>(
  state: TState,
  defaults: TState,
  schema: ShareSchema<TState>
): string {
  const params = new URLSearchParams()
  const keys = Object.keys(schema) as Array<keyof TState>

  for (const key of keys) {
    const rule = schema[key]
    const current = state[key]
    const fallback = defaults[key]
    if (current === fallback) continue

    if (rule.kind === 'boolean') {
      params.set(rule.param, current ? '1' : '0')
    } else if (typeof current === 'string') {
      const trimmed = current.trim()
      if (!trimmed || trimmed === fallback) continue
      params.set(rule.param, trimmed.slice(0, rule.maxLength ?? 24))
    }
  }

  return params.toString()
}

export function decodeShareQuery<TState extends Record<string, string | boolean>>(
  searchParams: { get: (name: string) => string | null },
  defaults: TState,
  schema: ShareSchema<TState>
): DecodedShareResult<TState> {
  const next = { ...defaults }
  let hasSharedParams = false
  const keys = Object.keys(schema) as Array<keyof TState>

  for (const key of keys) {
    const rule = schema[key]
    const raw = searchParams.get(rule.param)
    if (raw === null) continue

    if (rule.kind === 'boolean') {
      if (raw === '1' || raw === 'true') {
        next[key] = true as TState[typeof key]
        hasSharedParams = true
      } else if (raw === '0' || raw === 'false') {
        next[key] = false as TState[typeof key]
        hasSharedParams = true
      }
      continue
    }

    if (rule.kind === 'enum') {
      const candidate = raw.trim()
      if (rule.allowedValues?.includes(candidate as TState[typeof key])) {
        next[key] = candidate as TState[typeof key]
        hasSharedParams = true
      }
      continue
    }

    const numeric = sanitizeNumberString(raw, rule.maxLength ?? 16)
    if (numeric !== null) {
      next[key] = numeric as TState[typeof key]
      hasSharedParams = true
    }
  }

  return { state: next, hasSharedParams }
}

export function buildShareUrl<TState extends Record<string, string | boolean>>(
  pathname: string,
  state: TState,
  defaults: TState,
  schema: ShareSchema<TState>,
  origin?: string
): string {
  const query = encodeShareQuery(state, defaults, schema)
  const baseOrigin = origin ?? (typeof window !== 'undefined' ? window.location.origin : 'https://globokit.com')
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  return query ? `${baseOrigin}${cleanPath}?${query}` : `${baseOrigin}${cleanPath}`
}
