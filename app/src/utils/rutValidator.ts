export function rutValidator(rut: string): boolean {
  const cleanRut = rut.replace(/\./g, '').replace(/-/g, '')

  if (cleanRut.length < 2) return false

  const cuerpo = cleanRut.slice(0, -1)
  const dv = cleanRut.slice(-1).toUpperCase()

  if (!/^\d+$/.test(cuerpo)) return false

  let sum = 0
  let multiplicator = 2

  for (let i = cuerpo.length - 1; i >= 0; i--) {
    sum += parseInt(cuerpo[i]) * multiplicator
    multiplicator = multiplicator === 7 ? 2 : multiplicator + 1
  }

  const expectedVD = 11 - (sum % 11)
  const calculatedVD =
    expectedVD === 11 ? '0' : expectedVD === 10 ? 'K' : String(expectedVD)

  return dv === calculatedVD
}

export function formatRut(rut: string): string {
  const cleanRut = rut.replace(/\./g, '').replace(/-/g, '')

  if (cleanRut.length < 2) return rut

  const body = cleanRut.slice(0, -1)
  const dv = cleanRut.slice(-1).toUpperCase()

  const bodyWithPoints = body
    .split('')
    .reverse()
    .join('')
    .replace(/(\d{3})(?=\d)/g, '$1.')
    .split('')
    .reverse()
    .join('')

  return `${bodyWithPoints}-${dv}`
}
