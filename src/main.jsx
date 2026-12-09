import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import initScreenHeight from './screenHeight'
import './index.css'

// The site always opens on the home page after the loader, so don't restore old scroll positions on reload
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

initScreenHeight()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
