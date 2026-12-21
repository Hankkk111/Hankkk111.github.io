import '../store.js'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import App from './src/App.jsx'
import { AuthProvider } from './src/context/AuthContext.jsx'
import api from './src/api/axios.js'
import { startApi } from './api.js'
import './src/styles.css'
import '../note.css'

for (const [k, v] of [['token', 'browser-demo'], ['username', 'visitor'], ['role', 'Customer']]) globalThis.demoStorage.setItem(k, v)
const root = ReactDOM.createRoot(document.getElementById('root'))
let run = 0, taken = startApi(api)
const draw = () => root.render(<MemoryRouter key={run++}><AuthProvider><App /></AuthProvider></MemoryRouter>)

// Fills the real form with a time that is already taken, then sends it, so the refusal is one click away.
const fill = (name, value) => {
  const box = document.querySelector(`.booking-form [name="${name}"]`)
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value)
  box.dispatchEvent(new Event(box.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
}
document.getElementById('clash').addEventListener('click', async () => {
  if (!document.querySelector('.booking-form')) { draw(); await new Promise((r) => setTimeout(r, 500)) }
  const at = new Date(taken.startTime.getTime() + 15 * 6e4), two = (n) => String(n).padStart(2, '0')
  const typed = `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}T${two(at.getHours())}:${two(at.getMinutes())}`
  for (const [k, v] of [['serviceId', '1'], ['providerId', String(taken.providerId)], ['startTime', typed]]) { fill(k, v); await new Promise((r) => setTimeout(r, 60)) }
  document.querySelector('.booking-form button[type=submit]').click()
  document.querySelector('.booking-form').scrollIntoView({ block: 'nearest' })
})
document.getElementById('reset').addEventListener('click', () => { taken = startApi(api); draw() })
draw()
