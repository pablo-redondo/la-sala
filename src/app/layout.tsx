import type { Metadata, Viewport } from 'next'
import { Archivo } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageTransition from '@/components/PageTransition'
import RoomLight from '@/components/RoomLight'

// Fuente variable: el eje wdth (62–125) es el que estira y comprime los títulos.
const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-archivo' })

export const metadata: Metadata = {
  metadataBase: new URL('https://la-sala.pablo-redondo.dev'),
  title: 'La Sala',
  description: 'Qué ver y dónde verlo en España: películas y series con su reparto, su tráiler y las plataformas en las que están.',
  openGraph: { siteName: 'La Sala', locale: 'es_ES', type: 'website' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = { themeColor: '#170e0c', viewportFit: 'cover' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={archivo.variable}>
      <body>
        <a href="#contenido" className="skip">Saltar al contenido</a>
        <Navbar />
        <main id="contenido" tabIndex={-1}><PageTransition>{children}</PageTransition></main>
        <Footer />
        <RoomLight />
      </body>
    </html>
  )
}
