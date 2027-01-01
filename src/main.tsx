import '@fontsource/eb-garamond/400.css'
import '@fontsource/eb-garamond/400-italic.css'
import '@fontsource/eb-garamond/500.css'
import '@fontsource/alegreya-sans/400.css'
import '@fontsource/alegreya-sans/500.css'
import '@fontsource/noto-serif-malayalam/400.css'
import '@fontsource/noto-serif-tamil/400.css'
import '@fontsource/noto-serif-devanagari/400.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './locales'
import { startCloud } from './cloud'
import { startNative } from './native'

void startNative().then(() => { startCloud(); createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>) })

// Ask the browser not to clear prayers and progress when storage runs low.
void navigator.storage?.persist?.()
