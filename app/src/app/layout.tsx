import type { Metadata } from 'next'
import '@/styles/globals.css'

export const metadata: Metadata = {
  title: 'Mi Aplicación',
  description: 'Sistema de gestión',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-gray-50">
            <main className="flex overflow-auto p-6">
              {children}
            </main>
      </body>
    </html>
  )
}
