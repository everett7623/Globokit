// 名称: 外贸实操指南正文渲染组件
// 描述: 渲染决策摘要、核心公式块、对比表、实操要点与 FAQ 折叠问答
// 路径: Globokit/components/guides/guide-content.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

import { Calculator, CheckCircle2, CircleQuestionMark, Table2 } from 'lucide-react'
import type { TradeGuide } from '@/lib/guides'
import { GuideDiagramSlot } from './guide-diagram-slot'

export function GuideContent({ guide }: { guide: TradeGuide }) {
  return (
    <div className="space-y-8">
      <section className="rounded-lg border border-emerald-200/80 bg-emerald-50/70 p-5 dark:border-cyan-300/20 dark:bg-cyan-300/10">
        <h2 className="text-sm font-semibold text-emerald-900 dark:text-cyan-200">核心结论速览</h2>
        <ul className="mt-3 space-y-2">
          {guide.keyTakeaways.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm leading-6 text-slate-800 dark:text-slate-200">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600 dark:text-cyan-300" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>

      {guide.sections.map((section, sectionIndex) => (
        <div key={section.id} className="space-y-8">
          <section
            id={section.id}
            className="workstation-card scroll-mt-24 space-y-4 p-5 sm:p-6"
          >
          <h2 className="text-xl font-semibold text-slate-950 dark:text-white">{section.title}</h2>

          {section.paragraphs.map((text) => (
            <p key={text} className="text-sm leading-7 text-slate-700 dark:text-slate-300">
              {text}
            </p>
          ))}

          {section.formulas && section.formulas.length > 0 && (
            <div className="space-y-3">
              {section.formulas.map((formula) => (
                <div
                  key={formula.label}
                  className="rounded-md border border-slate-200 bg-slate-50/90 p-4 dark:border-white/10 dark:bg-white/5"
                >
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-cyan-300">
                    <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                    {formula.label}
                  </p>
                  <p className="mt-1.5 font-mono text-sm font-semibold text-slate-950 dark:text-white">
                    {formula.expression}
                  </p>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    {formula.note}
                  </p>
                </div>
              ))}
            </div>
          )}

          {section.table && (
            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Table2 className="h-3.5 w-3.5 text-emerald-600 dark:text-cyan-300" aria-hidden="true" />
                {section.table.title}
              </p>
              <div className="overflow-x-auto rounded-md border border-slate-200/80 dark:border-white/10">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b bg-slate-50 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                      {section.table.headers.map((header) => (
                        <th key={header} className="px-3 py-2.5">{header}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-white/10">
                    {section.table.rows.map((row) => (
                      <tr key={row.join('|')} className="hover:bg-slate-50/60 dark:hover:bg-white/3">
                        {row.map((cell, index) => (
                          <td
                            key={`${cell}-${index}`}
                            className={index === 0 ? 'px-3 py-2.5 font-medium text-slate-900 dark:text-white' : 'px-3 py-2.5 text-slate-600 dark:text-slate-300'}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {section.table.caption && (
                <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">{section.table.caption}</p>
              )}
            </div>
          )}

          {section.bullets && section.bullets.length > 0 && (
            <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700 dark:text-slate-300">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
          </section>
          {sectionIndex === 0 && <GuideDiagramSlot slug={guide.slug} />}
        </div>
      ))}

      <section className="space-y-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-slate-950 dark:text-white">
          <CircleQuestionMark className="h-5 w-5 text-emerald-600 dark:text-cyan-300" aria-hidden="true" />
          实操常见问题 FAQ
        </h2>
        <div className="space-y-2.5">
          {guide.faqs.map((faq, index) => (
            <details
              key={faq.question}
              open={index === 0}
              className="group rounded-lg border border-slate-200/80 bg-white/85 dark:border-white/10 dark:bg-white/4"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-slate-950 dark:text-white">
                {faq.question}
                <span className="text-slate-400 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
              </summary>
              <p className="border-t border-slate-100 px-4 py-3 text-sm leading-6 text-slate-600 dark:border-white/10 dark:text-slate-300">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
