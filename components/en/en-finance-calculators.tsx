// 名称: 英文版财务报价计算器组件
// 描述: 复用核心纯函数算法，为 /en 提供全英文外贸报价与信用证贴现实时交互计算
// 路径: Globokit/components/en/en-finance-calculators.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { calculateLcDiscount } from '@/lib/tools/lc-discount-calculator'
import { calculateQuote, QUOTE_TERM_OPTIONS, type QuoteTerm } from '@/lib/tools/quote-calculator'

const num = (v: string) => (Number.isFinite(Number.parseFloat(v)) ? Number.parseFloat(v) : 0)

export function EnQuoteCalculator() {
  const [term, setTerm] = useState<QuoteTerm>('FOB')
  const [unitCost, setUnitCost] = useState('48')
  const [qty, setQty] = useState('500')
  const [exportFee, setExportFee] = useState('1200')
  const [freight, setFreight] = useState('0')
  const [insurance, setInsurance] = useState('0')
  const [fx, setFx] = useState('7.2')
  const [margin, setMargin] = useState('22')
  const [rebate, setRebate] = useState('13')

  const calc = useMemo(() => {
    try {
      return {
        result: calculateQuote(
          {
            quoteTerm: term, unitCostCny: num(unitCost), quantity: num(qty), domesticFeeCny: 0, exportFeeCny: num(exportFee),
            internationalFreightCny: num(freight), insuranceFeeCny: num(insurance), destinationFeeCny: 0, importDutyTaxCny: 0,
            exchangeRate: num(fx), targetMarginPercent: num(margin), sellingPriceForeign: 0, commissionPercent: 0,
            paymentFeePercent: 1, rebatePercent: num(rebate), vatPercent: 13,
          },
          'target-margin'
        ),
        error: '',
      }
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : 'Invalid inputs' }
    }
  }, [term, unitCost, qty, exportFee, freight, insurance, fx, margin, rebate])

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">Export Pricing Parameters (CNY → USD)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Incoterm</Label>
            <select value={term} onChange={(e) => setTerm(e.target.value as QuoteTerm)} className="h-10 w-full rounded-md border bg-background px-2.5 text-sm">
              {QUOTE_TERM_OPTIONS.map((item) => <option key={item.code} value={item.code}>{item.code} — {item.nameEn}</option>)}
            </select>
          </div>
          <Field label="Factory Unit Cost (CNY)" value={unitCost} onChange={setUnitCost} />
          <Field label="Order Quantity" value={qty} onChange={setQty} />
          <Field label="Origin Port & Customs (CNY)" value={exportFee} onChange={setExportFee} />
          <Field label="International Freight (CNY)" value={freight} onChange={setFreight} />
          <Field label="Cargo Insurance (CNY)" value={insurance} onChange={setInsurance} />
          <Field label="FX Rate (CNY per USD)" value={fx} onChange={setFx} />
          <Field label="Target Margin (%)" value={margin} onChange={setMargin} />
          <Field label="Export Tax Rebate (%)" value={rebate} onChange={setRebate} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Quotation Output ({term})</CardTitle></CardHeader>
        <CardContent className="grid gap-2.5 text-sm">
          {calc.result ? (
            <>
              <Metric label="Recommended Unit Price" value={`USD ${calc.result.quotedUnitPriceForeign.toFixed(2)}`} strong />
              <Metric label="Breakeven Unit Price" value={`USD ${calc.result.breakevenUnitPriceForeign.toFixed(2)}`} />
              <Metric label="Total Order Value" value={`USD ${calc.result.totalQuoteForeign.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
              <Metric label="Estimated Net Profit" value={`CNY ${calc.result.profitCny.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} strong />
              <Metric label="Tax Rebate Offset" value={`-CNY ${calc.result.rebateAmountCny.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} />
            </>
          ) : (
            <p className="text-xs text-red-600">{calc.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function EnLcDiscountCalculator() {
  const [face, setFace] = useState('100000')
  const [tenor, setTenor] = useState('90')
  const [rate, setRate] = useState('4.5')
  const [accept, setAccept] = useState('0.125')
  const [cable, setCable] = useState('100')

  const calc = useMemo(() => {
    try {
      return {
        result: calculateLcDiscount({
          faceAmount: num(face), currency: 'USD', tenorDays: num(tenor), discountRatePercent: num(rate),
          acceptanceFeePercent: num(accept), cableFee: num(cable), sightFeePercent: 0.8,
        }),
        error: '',
      }
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : 'Invalid inputs' }
    }
  }, [face, tenor, rate, accept, cable])

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">Usance L/C Parameters (USD)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <Field label="L/C Face Amount" value={face} onChange={setFace} />
          <Field label="Tenor (Days)" value={tenor} onChange={setTenor} />
          <Field label="Discount Rate (% p.a.)" value={rate} onChange={setRate} />
          <Field label="Acceptance Fee (%)" value={accept} onChange={setAccept} />
          <Field label="Cable / Handling Fee" value={cable} onChange={setCable} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Discounting Summary (ACT/360)</CardTitle></CardHeader>
        <CardContent className="grid gap-2.5 text-sm">
          {calc.result ? (
            <>
              <Metric label="Net Proceeds" value={`USD ${calc.result.netProceeds.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} strong />
              <Metric label="Discount Interest" value={`USD ${calc.result.discountInterest.toFixed(2)}`} />
              <Metric label="Acceptance + Cable Fees" value={`USD ${(calc.result.acceptanceFee + calc.result.cableFee).toFixed(2)}`} />
              <Metric label="Total Discounting Cost" value={`USD ${calc.result.totalCost.toFixed(2)}`} />
              <Metric label="Effective Annualized Cost" value={`${calc.result.effectiveAnnualRatePercent}%`} strong />
            </>
          ) : (
            <p className="text-xs text-red-600">{calc.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <Input type="text" inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 tabular-nums" />
    </div>
  )
}

function Metric({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md bg-muted/50 px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? 'font-bold text-emerald-700 dark:text-cyan-200 tabular-nums' : 'font-medium tabular-nums'}>{value}</span>
    </div>
  )
}
