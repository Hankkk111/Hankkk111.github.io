// A stand-in for the ASP.NET Core API: same endpoints, overlap rule and messages as AppointmentService.cs.
import { answerWith, signIn, stop } from '../reply.js'

const SERVICES = [{ id: 1, name: 'Haircut', durationMinutes: 30, price: 45 }, { id: 2, name: 'Physio session', durationMinutes: 45, price: 95 }, { id: 3, name: 'Consultation', durationMinutes: 60, price: 120 }]
const PROVIDERS = [{ id: 1, name: 'Aroha Smith' }, { id: 2, name: 'Daniel Lee' }, { id: 3, name: 'Priya Nair' }]

// Dates are counted from today so the sample never goes stale.
const day = (days, hour, minute = 0) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(hour, minute, 0, 0); return d }

export function startApi(api) {
  const list = []
  const add = (customer, serviceId, providerId, start, status) => {
    const service = SERVICES.find((s) => s.id === serviceId) || stop(404, `Service not found with id: ${serviceId}`)
    const provider = PROVIDERS.find((p) => p.id === providerId) || stop(404, `Provider not found with id: ${providerId}`)
    const row = { id: list.length + 1, customerUsername: customer, providerId, providerName: provider.name, serviceId, serviceName: service.name, startTime: start, endTime: new Date(start.getTime() + service.durationMinutes * 6e4), status }
    list.push(row); return row
  }
  const first = add('visitor', 3, 3, day(2, 9), 'Confirmed')
  add('visitor', 1, 2, day(4, 13, 30), 'Pending')
  add('visitor', 2, 1, day(9, 10, 15), 'Confirmed')
  add('visitor', 1, 2, day(-7, 11), 'Completed')
  add('visitor', 3, 3, day(-13, 15), 'Cancelled')
  const send = (a) => ({ ...a, startTime: a.startTime.toISOString(), endTime: a.endTime.toISOString() })

  answerWith(api, [
    ['POST', /^\/auth\/(?:login|register)$/, signIn('Customer')],
    ['GET', /^\/services$/, () => SERVICES],
    ['GET', /^\/providers$/, () => PROVIDERS],
    ['GET', /^\/appointments$/, () => [...list].sort((a, b) => b.startTime - a.startTime).map(send)],
    ['POST', /^\/appointments$/, ({ body }) => {
      const service = SERVICES.find((s) => s.id === body.serviceId) || stop(404, `Service not found with id: ${body.serviceId}`)
      const provider = PROVIDERS.find((p) => p.id === body.providerId) || stop(404, `Provider not found with id: ${body.providerId}`)
      const start = new Date(body.startTime), end = new Date(start.getTime() + service.durationMinutes * 6e4)
      if (start < new Date()) stop(409, 'Cannot book an appointment in the past')
      if (list.some((a) => a.providerId === provider.id && a.status !== 'Cancelled' && a.startTime < end && a.endTime > start)) stop(409, `${provider.name} is already booked for part of that time slot. Please choose a different time.`)
      return send(add('visitor', service.id, provider.id, start, 'Pending'))
    }],
    ['DELETE', /^\/appointments\/(\d+)$/, ({ id }) => { const a = list.find((x) => x.id === id) || stop(404, `Appointment not found with id: ${id}`); a.status = 'Cancelled'; return null }],
  ])
  return first
}
