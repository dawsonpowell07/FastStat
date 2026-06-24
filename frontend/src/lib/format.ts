export function pct(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined) return '—'
  return (value * 100).toFixed(decimals) + '%'
}

export function avg(value: number | null | undefined, decimals = 1): string {
  if (value === null || value === undefined) return '—'
  return value.toFixed(decimals)
}

export function heightDisplay(inches: number | null | undefined): string {
  if (!inches) return '—'
  const ft = Math.floor(inches / 12)
  const inch = inches % 12
  return `${ft}'${inch}"`
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—'
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function playerName(player: { first_name: string; last_name: string }): string {
  return `${player.first_name} ${player.last_name}`
}

export function statDisplay(value: number | null | undefined, decimals = 0): string {
  if (value === null || value === undefined) return '0'
  return value.toFixed(decimals)
}
