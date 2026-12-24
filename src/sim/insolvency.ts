import { inDefault } from './loan'
import { resaleValue } from './fleet'
import { available, pay } from './ledger'
import type { World } from './world'

export interface Closure {
  day: string
  claim: number
  bankPaid: number
  bankLoss: number
  ownerPaid: number
}

export function windUp(w: World) {
  if (!inDefault(w) || w.trips.some(t => t.company === 'nord')) return
  const draft = structuredClone(w)
  const market = draft.market!
  const loan = market.loan!
  const interest = loan.plan.reduce((n, i) => n + (i.status === 'overdue' ? i.interest : 0), 0)
  const claim = loan.outstanding + interest
  const fleet = draft.trucks.filter(t => t.owner === 'nord')
  // An unfunded buyer cannot take the vehicles. Keep the company in default.
  if (fleet.some(t => t.busy) ||
      fleet.reduce((n,t) => n + resaleValue(draft, t.id), 0) > available(draft, 'dealer')) return
  for (const truck of fleet) {
    pay(draft, { from: 'dealer', to: 'nord', ore: resaleValue(draft, truck.id), ref: 'liquidate-' + truck.id })
    truck.owner = 'dealer'
  }
  const bankPaid = Math.min(available(draft, 'nord'), claim)
  if (bankPaid) pay(draft, { from: 'nord', to: 'bank', ore: bankPaid, ref: 'liquidate-bank' })
  const ownerPaid = available(draft, 'nord')
  if (ownerPaid) pay(draft, { from: 'nord', to: 'player', ore: ownerPaid, ref: 'liquidate-owner' })
  market.closure = { day: draft.day, claim, bankPaid, bankLoss: claim - bankPaid, ownerPaid }
  loan.outstanding = 0
  for (const i of loan.plan) if (i.status !== 'paid') i.status = 'closed'
  draft.nordShares.player = 0
  Object.assign(w, draft)
}
