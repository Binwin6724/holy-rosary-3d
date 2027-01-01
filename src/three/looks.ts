import type { EnvironmentId } from '../store'

export interface PlaceLook {
  hdr: string
  /** Strength of image-based light */
  light: number
  /** Out-of-focus photograph of the place, and how bright it appears */
  photo?: string
  exposure?: number
  turn: number
  key: { color: string; intensity: number; position: [number, number, number] }
  rim: { color: string; intensity: number }
  fog?: string
}

export const LOOKS: Record<EnvironmentId, PlaceLook> = {
  church: { hdr: 'church', light: 0.42, photo: 'church', exposure: 0.36, turn: 2.75, key: { color: '#ffcf96', intensity: 95, position: [-3.6, 4.2, 5.4] }, rim: { color: '#ff9d4a', intensity: 46 } },
  chapel: { hdr: 'chapel', light: 0.62, photo: 'chapel', exposure: 0.55, turn: 1.55, key: { color: '#ffe3bd', intensity: 80, position: [-3.4, 4.6, 5] }, rim: { color: '#ffd9a0', intensity: 34 } },
  table: { hdr: 'chapel', light: 0.3, photo: 'chapel', exposure: 0.16, turn: 0.4, key: { color: '#ffc98c', intensity: 82, position: [-3.8, 3.4, 5] }, rim: { color: '#ff8b3a', intensity: 48 } },
  cross: { hdr: 'church', light: 0.34, turn: 0, key: { color: '#ffe2bb', intensity: 82, position: [-3.4, 4, 5.4] }, rim: { color: '#ffd59a', intensity: 60 }, fog: '#0e0b09' },
  sunrise: { hdr: 'sunrise', light: 1.05, photo: 'sunrise', exposure: 0.92, turn: 2.2, key: { color: '#ffd3a8', intensity: 74, position: [-3.2, 3, 5.4] }, rim: { color: '#ff9f6b', intensity: 66 } },
  minimal: { hdr: 'church', light: 0.5, turn: 1, key: { color: '#fff0dc', intensity: 88, position: [-3.4, 4.4, 5.4] }, rim: { color: '#ffe0b8', intensity: 30 }, fog: '#14110e' },
}
