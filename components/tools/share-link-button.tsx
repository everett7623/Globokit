// 名称: 计算器分享链接按钮与提示条
// 描述: 一键生成并复制包含当前参数的分享链接，支持分享链接载入提示与 GA4 埋点
// 路径: Globokit/components/tools/share-link-button.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { extractToolSlugFromPathname, trackEvent } from '@/lib/analytics'
import { cn } from '@/lib/utils'

interface ShareLinkButtonProps {
  getShareUrl: () => string
  variant?: 'default' | 'outline' | 'secondary' | 'ghost'
  size?: 'default' | 'sm' | 'lg'
  label?: string
  className?: string
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.focus()
    textarea.select()
    const copied = document.execCommand('copy')
    textarea.remove()
    return copied
  }
}

export function ShareLinkButton({
  getShareUrl,
  variant = 'outline',
  size = 'default',
  label = '复制分享链接',
  className,
}: ShareLinkButtonProps) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = getShareUrl()
    const ok = await writeClipboard(url)
    if (!ok) return
    setCopied(true)
    trackEvent('tool_share_link', {
      tool_slug: extractToolSlugFromPathname(window.location.pathname),
    })
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      onClick={handleShare}
      className={cn(
        'transition-colors',
        copied && 'border-emerald-500 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-cyan-400/50 dark:bg-cyan-400/15 dark:text-cyan-200',
        className
      )}
    >
      {copied ? (
        <>
          <Check className="mr-2 h-4 w-4" aria-hidden="true" />
          已复制分享链接
        </>
      ) : (
        <>
          <Link2 className="mr-2 h-4 w-4" aria-hidden="true" />
          {label}
        </>
      )}
    </Button>
  )
}

export function SharedParamsBanner({ onReset }: { onReset: () => void }) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-md border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs text-emerald-800 dark:border-cyan-300/25 dark:bg-cyan-300/10 dark:text-cyan-200">
      <span className="inline-flex items-center gap-1.5 font-medium">
        <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        已从分享链接自动载入计算参数，可直接微调或重新生成链接。
      </span>
      <button
        type="button"
        onClick={onReset}
        className="font-semibold underline underline-offset-4 hover:opacity-80"
      >
        恢复默认示例
      </button>
    </div>
  )
}
