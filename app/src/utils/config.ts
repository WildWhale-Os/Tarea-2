function requireEnv(value: string | undefined, key: string): string {
  if (!value) {
    throw new Error(`Variable de entorno requerida no encontrada: ${key}`)
  }
  return value
}

export const config = {
  apiUrl:     requireEnv(process.env.NEXT_PUBLIC_API_URL, 'NEXT_PUBLIC_API_URL'),
  apiBaseUrl: requireEnv(process.env.NEXT_PUBLIC_API_BASE_URL, 'NEXT_PUBLIC_API_BASE_URL'),
} as const
