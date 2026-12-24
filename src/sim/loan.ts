import { defaultLimit, truckLoan } from '../data/campaign'
import { available, pay } from './ledger'
import type { Actor, World } from './world'

export interface Loan {
  borrower: 'nord'
  lender: 'bank'
  issued: string
  outstanding: number
  plan: ReturnType<typeof schedule>
}

export function schedule(start: string) {
  const { principal, monthlyBps, months } = truckLoan
  const [year, month, day] = start.split('-').map(Number)
  let remaining = principal
  return Array.from({ length: months }, (_, i) => {
    // Preserve the original day, capped at the end of short months.
    const due = new Date(Date.UTC(year, month + i + 1, 0))
    due.setUTCDate(Math.min(day, due.getUTCDate()))
    const payment = i + 1 === months ? remaining : Math.floor(principal / months)
    const interest = Math.round(remaining * monthlyBps / 10_000)
    remaining -= payment
    return { status: 'scheduled' as 'scheduled' | 'overdue' | 'paid' | 'closed', day: due.toISOString().slice(0, 10), payment, interest, remaining }
  })
}

export function borrow(w: World, actor: Actor, company: Actor) {
  if (!w.market || actor !== 'player' || company !== 'nord' || w.nordShares.player <= 50) {
    throw Error('No borrowing authority')
  }
  if (w.market.loan) throw Error('Loan already issued')
  const plan = schedule(w.day)
  pay(w, { from: 'bank', to: 'nord', ref: 'truck-loan', ore: truckLoan.principal })
  w.market.loan = { borrower: company, lender: 'bank', issued: w.day, outstanding: truckLoan.principal, plan }
}

type Instalment = Loan['plan'][number]

function collect(w: World, item: Instalment, manual: boolean) {
  const loan = w.market!.loan!
  const total = item.payment + item.interest
  if (available(w, loan.borrower) < total) {
    if (manual) throw Error('Insufficient funds')
    item.status = 'overdue'
    return
  }
  const ref = (manual ? 'arrears-' : 'due-') + item.day
  const staged = { ...w, cash: { ...w.cash }, ledger: [...w.ledger] }
  pay(staged, { from: loan.borrower, to: loan.lender, ore: item.payment, ref: ref + ':principal' })
  pay(staged, { from: loan.borrower, to: loan.lender, ore: item.interest, ref: ref + ':interest' })
  w.cash = staged.cash
  w.ledger = staged.ledger
  loan.outstanding -= item.payment
  item.status = 'paid'
}

export function serviceDebt(w: World) {
  const item = w.market?.loan?.plan.find(i => i.day === w.day && i.status === 'scheduled')
  if (item) collect(w, item, false)
}

export function repayArrears(w: World, actor: Actor, company: Actor) {
  if (inDefault(w)) throw Error('Company in liquidation')
  if (actor !== 'player' || company !== 'nord' || w.nordShares.player <= 50) throw Error('No authority')
  const item = w.market?.loan?.plan.find(i => i.status === 'overdue')
  if (!item) throw Error('No arrears')
  collect(w, item, true)
}

export function inDefault(w: World) {
  return (w.market?.loan?.plan.filter(i => i.status === 'overdue').length ?? 0) >= defaultLimit
}
