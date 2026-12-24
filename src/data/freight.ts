// Fixed first-freight fixture. All balances are in øre.
export const opening = {
  player: 500_000,
  nord: 200_000,
  odense: 400_000,
  aalborg: 400_000,
  households: 500_000,
}

export const routes = [
  { mill: 'odense', days: 2, fee: 35_000, wage: 12_000 },
  { mill: 'aalborg', days: 3, fee: 50_000, wage: 20_000 },
] as const
