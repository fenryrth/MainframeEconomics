import { millAccounts, mills } from './ownership'
import { accounts } from './statement'
import type { World } from './world'

export function wealth(w: World) {
  const market = w.market!
  const nordEquity = accounts(w, w.day.slice(0,7)).equity
  const nord = Math.floor(Math.max(0, nordEquity) * w.nordShares.player / 100)
  const stakes = (market ? mills : []).map(mill => {
    const { holders, issued } = market.books[mill]
    const shares = holders.player ?? 0
    const trade = market.trades.filter(t => t.mill === mill).at(-1)
    const equity = w.cash[mill] + millAccounts(w, mill).inventory
    const value = trade ? shares * trade.price : Math.floor(equity * shares / issued)
    return { mill, value, day: trade?.day }
  })
  const total = stakes.reduce((sum, s) => sum + s.value, w.cash.player + nord)
  return { total, nord, stakes, insolvent: nordEquity < 0 || !!market.closure }
}
