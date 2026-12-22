import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import RoomLight from '@/components/RoomLight'

// Fuente variable: el eje wdth (62–125) es el que estira y comprime los títulos.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' })

export const metadata: Metadata = {
  title: 'La Sala — Descubre películas y series',
  description: 'Explora las mejores películas y series, gestiona tu watchlist y descubre tendencias.',
}

export const viewport: Viewport = { themeColor: '#170e0c', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={archivo.variable}>
      <body>
        <Navbar />
        <main>{children}</main>
        <Footer />
        <RoomLight />
      </body>
    </html>
  )
}
