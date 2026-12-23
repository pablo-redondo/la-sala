export type Provider = { id: string; name: string; hue: number; chroma: number }

/** Plataformas de TMDB con el tono de cada marca. */
export const PROVIDERS: Provider[] = [
  { id: '8', name: 'Netflix', hue: 27, chroma: 0.17 },
  { id: '1899', name: 'HBO Max', hue: 285, chroma: 0.16 },
  { id: '337', name: 'Disney+', hue: 255, chroma: 0.13 },
  { id: '119', name: 'Prime Video', hue: 225, chroma: 0.1 },
  { id: '350', name: 'Apple TV+', hue: 60, chroma: 0.008 },
  { id: '149', name: 'Movistar+', hue: 205, chroma: 0.085 },
]
