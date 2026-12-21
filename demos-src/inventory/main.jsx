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

startApi(api)
for (const [k, v] of [['token', 'browser-demo'], ['username', 'visitor'], ['role', 'USER']]) globalThis.demoStorage.setItem(k, v)

const root = ReactDOM.createRoot(document.getElementById('root'))
let run = 0
const draw = () => root.render(<MemoryRouter key={run++}><AuthProvider><App /></AuthProvider></MemoryRouter>)
document.getElementById('reset').addEventListener('click', () => { startApi(api); draw() })
draw()
