import React from 'react'
import { createRoot } from 'react-dom/client'
import './src/index.css'
import '../note.css'
import App from './src/App.tsx'
import { ask } from './search.js'

// The app calls POST /chat. Here the reply comes from search.js instead of the hosted API.
const network = globalThis.fetch
globalThis.fetch = async (url, options) => {
  if (!String(url).endsWith('/chat')) return network(url, options)
  await new Promise((r) => setTimeout(r, 420))
  return new Response(JSON.stringify(ask(JSON.parse(options.body).query)), { status: 200, headers: { 'Content-Type': 'application/json' } })
}
createRoot(document.getElementById('root')).render(<App />)

// Sample questions type themselves into the real box and press the real button.
document.getElementById('ideas').addEventListener('click', (e) => {
  const idea = e.target.closest('button'), box = document.querySelector('form input')
  if (!idea || !box) return
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, idea.textContent)
  box.dispatchEvent(new Event('input', { bubbles: true }))
  setTimeout(() => box.form.requestSubmit(), 60)
})
