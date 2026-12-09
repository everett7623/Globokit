// 名称: 工具页 Suspense 骨架占位组件
// 描述: 为使用 useSearchParams 的工具页提供稳定首屏占位高度，消除客户端水合时的布局偏移（CLS）
// 路径: Globokit/components/tools/tool-suspense-fallback.tsx
// 作者: everettlabs
// 更新时间: 2026-12-08

export function ToolSuspenseFallback({ label }: { label: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[780px] space-y-6 py-2"
    >
      <div className="space-y-2">
        <div className="h-8 w-56 rounded-md bg-slate-200/80 dark:bg-slate-800" />
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <div key={item} className="workstation-card h-24 p-4">
            <div className="h-3.5 w-20 rounded bg-slate-200/80 dark:bg-slate-800" />
            <div className="mt-3 h-7 w-28 rounded bg-slate-200/70 dark:bg-slate-800/80" />
          </div>
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="workstation-card min-h-[460px] p-5" />
        <div className="workstation-card min-h-[460px] p-5" />
      </div>
    </div>
  )
}
