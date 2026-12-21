// Answers axios calls in the browser with the same status codes and bodies the real API sends.
import { AxiosError } from 'axios'
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
export const stop = (status, message, extra) => { throw Object.assign(new Error(message), { status, body: extra || { status, message } }) }
export function answerWith(api, routes) {
  api.defaults.adapter = async (config) => {
    await wait(140)
    const method = config.method.toUpperCase(), path = config.url.replace(/\?.*$/, '')
    const body = typeof config.data === 'string' ? JSON.parse(config.data) : config.data || {}
    for (const [verb, shape, run] of routes) {
      const m = verb === method && path.match(shape)
      if (!m) continue
      try { return { data: run({ body, params: config.params || {}, id: Number(m[1]) }), status: 200, statusText: 'OK', headers: {}, config } }
      catch (e) {
        if (!e.status) throw e
        const response = { status: e.status, data: e.body, headers: {}, config }
        throw new AxiosError(e.message, 'ERR_BAD_REQUEST', config, null, response)
      }
    }
    throw new AxiosError('Not found', 'ERR_BAD_REQUEST', config, null, { status: 404, data: { message: 'Not found' }, headers: {}, config })
  }
}
// Any name and password will do here. There are no accounts to protect.
export const signIn = (role) => ({ body }) => ({ token: 'browser-demo', username: body.username || 'visitor', role })
