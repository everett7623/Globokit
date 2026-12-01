// 名称: 英文版物流计算器组件
// 描述: 复用核心纯函数算法，为 /en 提供全英文装柜、空运计费重与货物保险费实时交互计算
// 路径: Globokit/components/en/en-logistics-calculators.tsx
// 作者: everettlabs
// 更新时间: 2026-12-01

'use client'

import { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { calculateAirFreight } from '@/lib/tools/air-freight-calculator'
import { calculateCargoInsurance, type InsurancePriceBasis } from '@/lib/tools/cargo-insurance-calculator'
import { calculateContainerLoad, CONTAINER_SPECS, type ContainerType } from '@/lib/tools/container-load-calculator'

const num = (v: string) => (Number.isFinite(Number.parseFloat(v)) ? Number.parseFloat(v) : 0)

export function EnContainerCalculator() {
  const [l, setL] = useState('60')
  const [w, setW] = useState('40')
  const [h, setH] = useState('35')
  const [gw, setGw] = useState('12')
  const [qty, setQty] = useState('1200')
  const [containerType, setContainerType] = useState<ContainerType>('40HQ')
  const [keepUpright, setKeepUpright] = useState(false)
  const [allowMixed, setAllowMixed] = useState(true)
  const [clearance, setClearance] = useState('0')

  const result = useMemo(
    () => calculateContainerLoad({
      lengthCm: num(l), widthCm: num(w), heightCm: num(h), grossWeightKg: num(gw),
      quantity: num(qty), containerType, keepUpright, allowMixedOrientation: allowMixed, clearanceCm: num(clearance),
    }),
    [l, w, h, gw, qty, containerType, keepUpright, allowMixed, clearance]
  )

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">Carton & Container Parameters</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Length (cm)" value={l} onChange={setL} />
            <Field label="Width (cm)" value={w} onChange={setW} />
            <Field label="Height (cm)" value={h} onChange={setH} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Gross Wt (kg)" value={gw} onChange={setGw} />
            <Field label="Cartons" value={qty} onChange={setQty} />
            <div className="space-y-1.5">
              <Label className="text-xs">Container</Label>
              <select value={containerType} onChange={(e) => setContainerType(e.target.value as ContainerType)} className="h-10 w-full rounded-md border bg-background px-2.5 text-sm">
                {(Object.keys(CONTAINER_SPECS) as ContainerType[]).map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={allowMixed} onChange={(e) => setAllowMixed(e.target.checked)} className="accent-emerald-600" />Mixed 90° residual fill</label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={keepUpright} onChange={(e) => setKeepUpright(e.target.checked)} className="accent-emerald-600" />Keep upright (This Side Up)</label>
            <label className="flex items-center gap-1.5">Clearance:
              <select value={clearance} onChange={(e) => setClearance(e.target.value)} className="rounded border bg-background px-1.5 py-1">
                <option value="0">0 cm</option><option value="1">1 cm</option><option value="2">2 cm</option>
              </select>
            </label>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Loading Summary ({containerType})</CardTitle></CardHeader>
        <CardContent className="grid gap-2.5 text-sm">
          <Metric label="Max Cartons / Container" value={`${result.maxCartonsPerContainer.toLocaleString('en-US')} cartons`} strong />
          <Metric label="Required Containers" value={`${result.requiredContainers} × ${containerType} (last: ${result.lastContainerCartons})`} />
          <Metric label="Carton / Total CBM" value={`${result.cartonCbm} CBM / ${result.totalCbm} CBM`} />
          <Metric label="Mixed Residual Extra" value={result.mixedFill.enabled ? `+${result.mixedFill.extraCartons} cartons` : '0 cartons'} />
          <Metric label="Full-Load Volume Utilization" value={`${result.singleContainerVolumeUtilizationPercent}%`} />
          <Metric label="Limiting Factor" value={result.limitingFactor.toUpperCase()} />
        </CardContent>
      </Card>
    </div>
  )
}

export function EnAirFreightCalculator() {
  const [l, setL] = useState('50')
  const [w, setW] = useState('40')
  const [h, setH] = useState('35')
  const [gw, setGw] = useState('9')
  const [qty, setQty] = useState('10')
  const [divisor, setDivisor] = useState('5000')
  const [rate, setRate] = useState('5.8')
  const [fuel, setFuel] = useState('18')

  const result = useMemo(
    () => calculateAirFreight({
      lengthCm: num(l), widthCm: num(w), heightCm: num(h), grossWeightKg: num(gw), netWeightKg: num(gw),
      quantity: num(qty), divisor: num(divisor) || 5000, ratePerKg: num(rate), minCharge: 0, fuelSurchargePercent: num(fuel), handlingFee: 0,
    }),
    [l, w, h, gw, qty, divisor, rate, fuel]
  )

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">Shipment Dimensions & Rate</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Field label="Length (cm)" value={l} onChange={setL} />
            <Field label="Width (cm)" value={w} onChange={setW} />
            <Field label="Height (cm)" value={h} onChange={setH} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Gross Wt/Ctn (kg)" value={gw} onChange={setGw} />
            <Field label="Cartons" value={qty} onChange={setQty} />
            <div className="space-y-1.5">
              <Label className="text-xs">DIM Divisor</Label>
              <select value={divisor} onChange={(e) => setDivisor(e.target.value)} className="h-10 w-full rounded-md border bg-background px-2.5 text-sm">
                <option value="5000">/5000 (Express)</option>
                <option value="6000">/6000 (Air Cargo)</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Rate per kg" value={rate} onChange={setRate} />
            <Field label="Fuel Surcharge (%)" value={fuel} onChange={setFuel} />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Chargeable Weight & Cost</CardTitle></CardHeader>
        <CardContent className="grid gap-2.5 text-sm">
          <Metric label="Chargeable Weight" value={`${result.chargeableWeightKg.toFixed(2)} kg`} strong />
          <Metric label="Billing Basis" value={result.billingBasis === 'volumetric' ? 'Volumetric Weight' : 'Actual Gross Weight'} />
          <Metric label="Total Actual Weight" value={`${result.actualWeightKg.toFixed(2)} kg`} />
          <Metric label="Total Volumetric Weight" value={`${result.volumetricWeightKg.toFixed(2)} kg`} />
          <Metric label="Estimated Total Charge" value={`${result.totalCharge.toFixed(2)}`} strong />
        </CardContent>
      </Card>
    </div>
  )
}

export function EnCargoInsuranceCalculator() {
  const [basis, setBasis] = useState<InsurancePriceBasis>('FOB')
  const [amount, setAmount] = useState('50000')
  const [freight, setFreight] = useState('2800')
  const [markup, setMarkup] = useState('10')
  const [rate, setRate] = useState('0.12')
  const [warRate, setWarRate] = useState('0.03')

  const calc = useMemo(() => {
    try {
      return {
        result: calculateCargoInsurance({
          priceBasis: basis, amount: num(amount), freightAmount: num(freight),
          markupPercent: num(markup), premiumRatePercent: num(rate), warRiskRatePercent: num(warRate), currency: 'USD',
        }),
        error: '',
      }
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : 'Invalid inputs' }
    }
  }, [basis, amount, freight, markup, rate, warRate])

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader><CardTitle className="text-base">Cargo & Policy Parameters (USD)</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Price Basis</Label>
            <select value={basis} onChange={(e) => setBasis(e.target.value as InsurancePriceBasis)} className="h-10 w-full rounded-md border bg-background px-2.5 text-sm">
              <option value="FOB">FOB</option><option value="CFR">CFR</option><option value="CIF">CIF</option>
            </select>
          </div>
          <Field label={`${basis} Cargo Value`} value={amount} onChange={setAmount} />
          <Field label="Ocean Freight (FOB)" value={freight} onChange={setFreight} />
          <Field label="Markup (%)" value={markup} onChange={setMarkup} />
          <Field label="Marine Rate (%)" value={rate} onChange={setRate} />
          <Field label="War Risk Rate (%)" value={warRate} onChange={setWarRate} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="text-base">Insurance Calculation</CardTitle></CardHeader>
        <CardContent className="grid gap-2.5 text-sm">
          {calc.result ? (
            <>
              <Metric label="Calculated CIF Value" value={`USD ${calc.result.cifValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} />
              <Metric label={`Insured Amount (${calc.result.insuredPercentOfCif}%)`} value={`USD ${calc.result.insuredAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} />
              <Metric label="Base Marine Premium" value={`USD ${calc.result.basePremium.toFixed(2)}`} />
              <Metric label="War Risk Premium" value={`USD ${calc.result.warRiskPremium.toFixed(2)}`} />
              <Metric label="Total Premium" value={`USD ${calc.result.totalPremium.toFixed(2)}`} strong />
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
