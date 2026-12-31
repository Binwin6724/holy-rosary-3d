import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'io.github.binwin6724.holyrosary',
  appName: 'Holy Rosary',
  webDir: 'dist-native',
  backgroundColor: '#17120e',
  plugins: {
    SplashScreen: { launchAutoHide: true, launchShowDuration: 4000, backgroundColor: '#17120e' },
    SystemBars: { insetsHandling: 'css', style: 'DARK' },
  },
}
export default config
