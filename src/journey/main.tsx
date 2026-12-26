import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import Journey from './Journey'
import './journey.css'
import './revamp.css'
import '../lib/posthog'

if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Journey />
  </StrictMode>,
)
