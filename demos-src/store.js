// Keeps the sign-in in memory, so a demo never touches the visitor's browser storage.
const box = {}
globalThis.demoStorage = {
  getItem: (k) => (k in box ? box[k] : null),
  setItem: (k, v) => { box[k] = String(v) },
  removeItem: (k) => { delete box[k] },
}
// The page can be framed where confirm() is switched off. Nothing here is permanent, so say yes.
globalThis.confirm = () => true
