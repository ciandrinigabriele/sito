// Standard Italian planning scenarios for the 2026 tax year, expressed over 12 months.
export const flatLimit = 85_000
export const vatRates = [0, 4, 5, 10, 22]
export const profitabilityRates = [
  [40, 'Alimentari e bevande, commercio, alloggio e ristorazione'],
  [54, 'Commercio ambulante non alimentare'],
  [62, 'Intermediari del commercio'],
  [67, 'Altre attività'],
  [78, 'Professioni, attività tecniche, sanità, istruzione e finanza'],
  [86, 'Costruzioni e immobili'],
]

const socialSecurityCap = 122_295
const tradeMinimum = 18_808
const tradeBracket = 56_224
const socialSecurityRates = { 'gs-full': 0.2607, 'gs-reduced': 0.24 }
const tradeRates = { artisan: 0.24, merchant: 0.2448 }

export function amount(value) {
  const raw = String(value ?? '').trim()
  if (!/^\d+(?:[.,]\d+)?$/.test(raw)) return null
  const number = Number(raw.replace(',', '.'))
  return Number.isSafeInteger(Math.floor(number)) ? number : null
}

const irpefBrackets = [
  { from: 0, to: 28_000, rate: 23, label: 'Fino a 28.000 €' },
  { from: 28_000, to: 50_000, rate: 33, label: 'Oltre 28.000 € e fino a 50.000 €' },
  { from: 50_000, to: Infinity, rate: 43, label: 'Oltre 50.000 €' },
]

function irpefShares(income, otherIncome = 0) {
  return irpefBrackets.map(({ from, to, rate, label }) => {
    const taxable = Math.max(0, Math.min(otherIncome + income, to) - Math.max(otherIncome, from))
    return { rate, label, taxable, tax: taxable * rate / 100 }
  })
}

export function grossIrpef(income) {
  return irpefShares(income).reduce((total, { tax }) => total + tax, 0)
}

function contributionsFor(draft, regime) {
  const sharedRate = socialSecurityRates[draft.pension]
  if (typeof sharedRate === 'number') {
    const remainingCap = Math.max(0, socialSecurityCap - (amount(draft.otherGsBase) ?? 0))
    return { amount: (base) => Math.min(base, remainingCap) * sharedRate, breaks: [remainingCap] }
  }
  const tradeRate = tradeRates[draft.pension]
  if (typeof tradeRate === 'number') {
    const cap = draft.pensionHistory === 'pre-1996' ? 93_707 : socialSecurityCap
    const reduction = regime === 'flat' && draft.flatPensionDiscount === '35' ? 0.65 : 1
    return {
      amount: (base) => {
        const insured = Math.min(cap, Math.max(base, tradeMinimum))
        return (insured * tradeRate + Math.max(0, insured - tradeBracket) * 0.01) * reduction + 7.44
      },
      breaks: [tradeMinimum, tradeBracket, cap],
    }
  }
  const manual = amount(draft[`${regime}Contributions`])
  return draft.pension === 'manual' && manual !== null ? { amount: () => manual, breaks: [] } : null
}

export function calculateOrdinaryEstimate(draft, expenses) {
  const revenue = amount(draft.revenue)
  const deductible = amount(draft.deductible) ?? expenses
  const otherIncome = amount(draft.otherIncome) ?? 0
  const localTax = amount(draft.localTax)
  const validDeduction = deductible <= expenses
  const operatingMargin = revenue === null ? null : revenue - expenses
  const base = revenue === null || !validDeduction ? null : Math.max(0, revenue - deductible)
  const pension = contributionsFor(draft, 'ordinary')
  const contribution = base === null ? null : pension?.amount(base) ?? null
  const taxable = base === null ? null : Math.max(0, base - (contribution ?? 0))
  const brackets = irpefShares(taxable ?? 0, otherIncome)
  const irpef = taxable === null ? null : brackets.reduce((total, { tax }) => total + tax, 0)
  const available = irpef === null ? null : operatingMargin - irpef - (contribution ?? 0) - (localTax ?? 0)
  return { revenue, operatingMargin, contribution, taxable, brackets, irpef, localTax, available, validDeduction }
}

function costInputs(draft, product) {
  const fixed = amount(draft.costs)
  const variable = product ? amount(draft.unitCost) : 0
  const fixedVat = amount(draft.fixedInputVat) ?? 0
  const unitVat = product ? amount(draft.unitInputVat) ?? 0 : 0
  const fixedCredit = amount(draft.fixedVatCredit) ?? 0
  const unitCredit = product ? amount(draft.unitVatCredit) ?? 0 : 0
  const invalidVatCredit = fixedCredit > fixedVat || unitCredit > unitVat
  if (fixed === null || variable === null) return { invalidVatCredit }
  return {
    flat: { fixed: fixed + fixedVat, perSale: variable + unitVat },
    ordinary: { fixed: fixed + fixedVat - fixedCredit, perSale: variable + unitVat - unitCredit },
    vatCredit: { fixed: fixedCredit, perSale: unitCredit },
    invalidVatCredit,
  }
}

const totalAt = ({ fixed, perSale }, units) => fixed + perSale * units

export function salesVatRate(draft) {
  if (draft.vatRate === 'mixed') {
    const shares = vatRates.map((rate) => amount(draft[`vatShare${rate}`]) ?? 0)
    if (Math.abs(shares.reduce((sum, share) => sum + share, 0) - 100) > 0.0001) return null
    return shares.reduce((average, share, i) => average + share * vatRates[i] / 100, 0)
  }
  const rate = amount(draft.vatRate)
  return vatRates.includes(rate) ? rate : null
}

// Find the first whole unit reaching the target, splitting at fiscal brackets so
// a volume projection also works when net margin changes direction between bands.
function minimumUnits(available, goal, breaks = [], limit = Infinity) {
  if (available(0) >= goal) return 0
  const capacity = Math.min(limit, Number.MAX_SAFE_INTEGER)
  const boundaries = [...new Set(breaks.flatMap((n) => [Math.floor(n), Math.ceil(n)])
    .filter((n) => Number.isSafeInteger(n) && n > 0 && n < capacity))].sort((a, b) => a - b)
  if (Number.isFinite(limit)) boundaries.push(capacity)

  const bisect = (low, high) => {
    while (high - low > 1) {
      const mid = low + Math.floor((high - low) / 2)
      if (available(mid) >= goal) high = mid
      else low = mid
    }
    return high
  }

  let low = 0
  for (const high of boundaries) {
    if (available(high) >= goal) return bisect(low, high)
    low = high
  }
  if (Number.isFinite(limit)) return null
  let high = Math.max(100, 2 * low)
  if (available(high) <= available(low)) return null
  while (Number.isSafeInteger(high)) {
    if (available(high) >= goal) return bisect(low, high)
    low = high
    high *= 2
  }
  return null
}

function baseAtTaxable(taxable, pension) {
  let low = 0
  let high = taxable + pension(socialSecurityCap)
  for (let i = 0; i < 55; i++) {
    const middle = (low + high) / 2
    if (middle - pension(middle) < taxable) low = middle
    else high = middle
  }
  return high
}

function incomeAtGrossIrpef(tax) {
  if (tax <= 6_440) return tax / 0.23
  if (tax <= 13_700) return 28_000 + (tax - 6_440) / 0.33
  return 50_000 + (tax - 13_700) / 0.43
}

function flatModel(draft, costs) {
  const coefficient = amount(draft.coefficient)
  const rate = amount(draft.flatTax)
  const pension = contributionsFor(draft, 'flat')
  if (!costs || !profitabilityRates.some(([value]) => value === coefficient) || ![5, 15].includes(rate) || !pension) return null
  const factor = coefficient / 100
  const breaks = [...pension.breaks, baseAtTaxable(0, pension.amount)]
  return {
    estimate(revenue, units) {
      const base = revenue * factor
      const contribution = pension.amount(base)
      const tax = Math.max(0, base - contribution) * rate / 100
      const expenses = totalAt(costs, units)
      return { revenue, expenses, tax, contribution, available: revenue - expenses - tax - contribution }
    },
    volumeBreaks(price) { return breaks.map((base) => base / (price * factor)) },
    limit: flatLimit,
  }
}

function ordinaryModel(draft, costs, invalidVatCredit) {
  const deductible = amount(draft.deductible)
  const unitDeductible = draft.workKind === 'product' ? amount(draft.unitDeductible) : 0
  const otherIncome = amount(draft.otherIncome)
  const localTax = amount(draft.localTax)
  const taxRelief = amount(draft.ordinaryTaxRelief) ?? 0
  const pension = contributionsFor(draft, 'ordinary')
  if (!costs || invalidVatCredit || !pension || deductible === null || deductible > costs.fixed
    || unitDeductible === null || unitDeductible > costs.perSale || otherIncome === null || localTax === null) return null
  const taxableRelief = incomeAtGrossIrpef(grossIrpef(otherIncome) + taxRelief) - otherIncome
  const cuts = [0, ...pension.breaks, ...[0, 28_000 - otherIncome, 50_000 - otherIncome, taxableRelief]
    .filter((value) => value >= 0).map((value) => baseAtTaxable(value, pension.amount))]
  return {
    estimate(revenue, units) {
      const base = Math.max(0, revenue - deductible - unitDeductible * units)
      const contribution = pension.amount(base)
      const profit = Math.max(0, base - contribution)
      const irpef = grossIrpef(otherIncome + profit) - grossIrpef(otherIncome)
      const relief = Math.min(irpef, taxRelief)
      const tax = irpef - relief + localTax
      const expenses = totalAt(costs, units)
      return { revenue, expenses, tax, irpef, relief, localTax, contribution, available: revenue - expenses - tax - contribution }
    },
    volumeBreaks(price) { return cuts.map((base) => (base + deductible) / (price - unitDeductible)) },
  }
}

function project(model, { price, units, goal, vatFactor, vatCredit }) {
  if (!model) return null
  const revenue = price !== null && units !== null ? price * units : null
  const limit = model.limit ?? Infinity
  const exceedsLimit = revenue > limit + 1e-8
  const projection = revenue !== null && !exceedsLimit ? model.estimate(revenue, units) : null
  const neededCents = goal > 0 && units > 0
    ? minimumUnits((cents) => model.estimate(cents / 100 * units, units).available, goal, [], Math.floor(limit / units * 100))
    : null
  const neededPrice = neededCents === null ? null : neededCents / 100
  const neededVolume = goal > 0 && price > 0
    ? minimumUnits((volume) => model.estimate(price * volume, volume).available, goal, model.volumeBreaks(price), Math.floor(limit / price))
    : null
  const charged = revenue !== null && vatFactor !== null ? revenue * (vatFactor - 1) : null
  const credit = units !== null && vatCredit ? totalAt(vatCredit, units) : null
  return { projection, neededPrice, neededVolume, revenue, charged, credit, exceedsLimit }
}

export function calculateIncome(draft) {
  const product = draft.workKind === 'product'
  const goal = (amount(draft.monthlyGoal) ?? 0) * 12
  const workHours = amount(draft.workHours)
  const billedHours = amount(draft.billedHours) ?? workHours
  const weeks = amount(draft.weeks)
  const validHours = workHours !== null && workHours <= 168 && billedHours !== null && billedHours <= workHours
  const sales = amount(draft.monthlyUnits)
  const units = product ? (sales === null ? null : sales * 12)
    : (validHours && weeks > 0 && weeks <= 52 ? billedHours * weeks : null)
  const price = amount(product ? draft.salePrice : draft.tariff)
  const vat = salesVatRate(draft)
  const vatFactor = vat === null ? null : 1 + vat / 100
  const ordinaryPrice = draft.priceBasis === 'gross' ? (vatFactor === null || price === null ? null : price / vatFactor) : price
  const costs = costInputs(draft, product)
  const ordinary = ordinaryModel(draft, costs.ordinary, costs.invalidVatCredit)
  return {
    product, goal, units, validHours, workHours, weeks, vatFactor, price, ordinaryPrice,
    invalidVatCredit: costs.invalidVatCredit,
    flat: project(flatModel(draft, costs.flat), { price, units, goal, vatFactor: 1 }),
    ordinary: project(ordinary, { price: ordinaryPrice, units, goal, vatFactor, vatCredit: costs.vatCredit }),
  }
}
