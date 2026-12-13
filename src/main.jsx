import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Design tokens must load before global styles
import './styles/tokens.css'
import './styles/reset.css'
import './styles/global.css'

import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
