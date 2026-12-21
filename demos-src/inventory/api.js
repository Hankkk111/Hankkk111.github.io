// A stand-in for the Spring Boot API: same endpoints, paging, search and error messages as ProductService.java.
import { answerWith, signIn, stop } from '../reply.js'

const SAMPLE = [
  ['Wireless Barcode Scanner', 'SCN-2041', 'Hardware', 42, 189], ['Thermal Label Roll 100x150', 'LBL-0150', 'Consumables', 6, 24.5],
  ['Pallet Wrap 500mm', 'PLT-0500', 'Packaging', 118, 17.9], ['Adjustable Shelf Bracket', 'SHF-1120', 'Storage', 0, 12.75],
  ['Storage Bin, 32 L', 'BIN-0032', 'Storage', 64, 21], ['Packing Tape 48mm', 'TPE-0048', 'Packaging', 230, 3.95],
  ['Hand Pallet Truck 2.5T', 'HPT-2500', 'Hardware', 3, 649], ['Safety Gloves, Large', 'GLV-0003', 'Safety', 87, 8.4],
  ['Bubble Wrap 1.2m', 'BUB-1200', 'Packaging', 35, 42], ['Label Printer 203dpi', 'PRN-0203', 'Hardware', 9, 415],
  ['Hi-vis Vest, Medium', 'VST-0002', 'Safety', 54, 14.5], ['Carton 400x300x200', 'CTN-4032', 'Packaging', 410, 1.85],
  ['Box Cutter, Retractable', 'CUT-0017', 'Tools', 73, 9.9], ['Floor Marking Tape, Yellow', 'TPE-0101', 'Safety', 0, 18.2],
  ['Platform Trolley 300kg', 'TRL-0300', 'Hardware', 7, 229], ['Shelf Label Holder, 1m', 'LBL-1000', 'Storage', 160, 4.6],
  ['Document Pouches, 100 pack', 'PCH-0100', 'Consumables', 28, 16.9], ['Digital Scale 150kg', 'SCL-0150', 'Hardware', 5, 178],
  ['First Aid Kit, Wall Mount', 'AID-0001', 'Safety', 12, 89], ['Stretch Film Dispenser', 'DSP-0500', 'Tools', 19, 33.5],
  ['Mesh Basket, Stackable', 'BIN-0110', 'Storage', 46, 27.4], ['Marker Pens, 12 pack', 'PEN-0012', 'Consumables', 91, 11.2],
]
const has = (value, word) => (value || '').toLowerCase().includes(word)

export function startApi(api) {
  let next = SAMPLE.length + 1
  let rows = SAMPLE.map(([name, sku, category, quantity, price], i) => ({ id: i + 1, name, sku, description: '', category, quantity, price }))
  const find = (id) => rows.find((p) => p.id === id) || stop(404, `Product not found with id: ${id}`)
  const check = (p) => {
    const errors = {}
    if (!p.name?.trim()) errors.name = 'Product name is required'
    if (!p.sku?.trim()) errors.sku = 'SKU is required'
    if (p.quantity == null) errors.quantity = 'Quantity is required'; else if (p.quantity < 0) errors.quantity = 'Quantity cannot be negative'
    if (p.price == null) errors.price = 'Price is required'; else if (p.price < 0) errors.price = 'Price cannot be negative'
    if (Object.keys(errors).length) stop(400, 'Validation failed', { status: 400, errors })
  }
  const unique = (sku) => { if (rows.some((p) => p.sku === sku)) stop(409, `SKU already exists: ${sku}`) }
  const pick = ({ name, sku, description, category, quantity, price }) => ({ name, sku, description, category, quantity, price })

  answerWith(api, [
    ['POST', /^\/auth\/(?:login|register)$/, signIn('USER')],
    ['GET', /^\/products$/, ({ params }) => {
      const page = Number(params.page) || 0, size = Number(params.size) || 10, word = (params.keyword || '').toLowerCase()
      const hits = rows.filter((p) => has(p.name, word) || has(p.sku, word) || has(p.category, word))
      const totalPages = Math.ceil(hits.length / size)
      return { content: hits.slice(page * size, (page + 1) * size), currentPage: page, pageSize: size, totalElements: hits.length, totalPages, last: page >= totalPages - 1 }
    }],
    ['POST', /^\/products$/, ({ body }) => { check(body); unique(body.sku); const made = { id: next++, ...pick(body) }; rows = [...rows, made]; return made }],
    ['PUT', /^\/products\/(\d+)$/, ({ id, body }) => {
      check(body); const old = find(id); if (old.sku !== body.sku) unique(body.sku)
      const changed = { id, ...pick(body) }; rows = rows.map((p) => (p.id === id ? changed : p)); return changed
    }],
    ['DELETE', /^\/products\/(\d+)$/, ({ id }) => { find(id); rows = rows.filter((p) => p.id !== id); return null }],
  ])
}
