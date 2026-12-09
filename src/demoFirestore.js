// Session-only store for the mobile project's follow service.
export const db = new Map()
export const collection = store => store
export const doc = (store, name, id) => ({ store, id })
export const addDoc = (store, data) => store.set(crypto.randomUUID(), data)
export const deleteDoc = ({ store, id }) => store.delete(id)
export const where = (field, operator, value) => row => operator === '==' && row[field] === value
export const query = (store, ...filters) => ({ store, filters })
export function getDocs({ store, filters }) {
  const rows = [...store].filter(([, data]) => filters.every(matches => matches(data)))
  return { empty: !rows.length, size: rows.length, forEach: fn => rows.forEach(([id]) => fn({ id })) }
}
