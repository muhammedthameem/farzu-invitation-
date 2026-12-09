import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const removeNlWrapElements = () => {
  document.querySelectorAll('.nl-wrap').forEach((el) => el.remove())
}

removeNlWrapElements()

if (typeof MutationObserver !== 'undefined') {
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== 1) continue
        if (node.matches('.nl-wrap')) {
          node.remove()
        } else {
          node.querySelectorAll('.nl-wrap').forEach((el) => el.remove())
        }
      }
    }
  })

  observer.observe(document.documentElement, { childList: true, subtree: true })
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
