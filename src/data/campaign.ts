// Reversible campaign settings. Monetary values in øre.
export const capital = { farm: 100_000, west: 200_000, bank: 1_000_000, dealer: 500_000 }
export const field = {
  id: 'aarhus-north', interval: 3, kg: 10_000, harvestWage: 18_000, grainPrice: 20_000,
}
export const millWage = 5_000
export const flourPrice = 65_000
export const targetKg = 20_000
export const bids = {
  odense: { min: 25_000, max: 35_000 },
  aalborg: { min: 30_000, max: 40_000 },
}
export const graceDays = 3
export const truckLoan = { principal: 100_000, monthlyBps: 100, months: 10 }
export const truckPrice = 250_000
export const fleetPolicy = { openingValue: 250_000, residual: 25_000, months: 60, resaleBps: 8000 }
export const defaultLimit = 3
export const upgrade = { id: 'truck-03', capacityKg: 15000, price: 325000, release: '1951-01-01' }
