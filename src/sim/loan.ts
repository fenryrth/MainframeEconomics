import { truckLoan } from '../data/campaign'
import { pay } from './ledger'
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
    return { day: due.toISOString().slice(0, 10), payment, interest, remaining }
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
