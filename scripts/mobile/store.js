// Temporary on-device data for the Expo demo.
export const db = new Map()
export const auth = {currentUser: null}
const accounts = new Map()
const listeners = new Set()
const channels = new Set()
let sequence = 0
export function collection(_, name) {
  if (!db.has(name)) db.set(name, new Map())
  return db.get(name)
}
export const doc = (_, name, id) => ({table: collection(db, name), id})
export const getDoc = ({table,id}) => ({id, exists: () => table.has(id), data: () => table.get(id)})
export const setDoc = ({table,id}, value, options) => table.set(id, options?.merge ? {...table.get(id), ...value} : value)
export function addDoc(table, data) {
  const id = String(++sequence)
  table.set(id, data)
  for (const channel of channels) {
    if (collection(db, channel.table) === table) channel.callback({eventType:'INSERT',new:{...data,id}})
  }
  return {id}
}
export const deleteDoc = ({table,id}) => table.delete(id)
export const where = (key, op, value) => rows => rows.filter(row => row.data()[key] === value)
export const limit = count => rows => rows.slice(0,count)
export const orderBy = (key, dir) => rows => rows.sort((a,b) => (dir === 'desc' ? -1 : 1) * String(a.data()[key]).localeCompare(String(b.data()[key])))
export const query = (table,...filters) => ({table,filters})
export function getDocs({table,filters}) {
  const rows = Array.from(table, ([id, value]) => ({id,data:()=>value}))
  const docs = filters.reduce((list,filter)=>filter(list),rows)
  return {docs, empty:!docs.length, size:docs.length, forEach: fn=>docs.forEach(fn)}
}
function setUser(user) {
  auth.currentUser = user
  listeners.forEach(fn => fn(user))
  return {user}
}
export function onAuthStateChanged(_, fn) {
  listeners.add(fn)
  fn(auth.currentUser)
  return () => listeners.delete(fn)
}
export function createUserWithEmailAndPassword(_, address, password, name) {
  const email = address.trim().toLowerCase()
  if (!email.includes('@') || password.length < 6 || accounts.has(email)) throw Error('Тест имэйл, нууц үгээ шалгана уу (6 ба түүнээс олон тэмдэгт).')
  const user = {email, uid:String(++sequence), displayName:name || email.split('@')[0]}
  accounts.set(email,{user,password})
  setDoc(doc(db,'users',user.uid),{name:user.displayName,email})
  return setUser(user)
}
export function signInWithEmailAndPassword(_, address, password) {
  const account = accounts.get(address.trim().toLowerCase())
  if (!account || account.password !== password) throw Error('Имэйл эсвэл нууц үг буруу байна.')
  return setUser(account.user)
}
export const signOut = () => setUser(null)
createUserWithEmailAndPassword(auth,'demo@rito.test','MobileDemo-123','Rito')
signOut()

export const supabase = {
  channel() {
    return {
      on(_, options, callback) { Object.assign(this,{table:options.table,callback}); return this },
      subscribe() { channels.add(this); return this }
    }
  },
  removeChannel(channel) { channels.delete(channel) },
  from(name) {
    const table = collection(db,name)
    const filters = []
    let insert, remove = false, single = false
    return {
      select() { return this }, order() { return this },
      eq(key,value) { filters.push(row => row[key] === value); return this },
      single() { single = true; return this },
      insert(value) { insert = value; return this },
      delete() { remove = true; return this },
      then(resolve,reject) {
        try {
          const entries = insert ? [[addDoc(table,insert).id,insert]] : [...table]
          const rows = entries.map(([id,value])=>({...value,id})).filter(row=>filters.every(fn=>fn(row)))
          if (remove) rows.forEach(row=>table.delete(row.id))
          for (const row of rows) {
            row.user = collection(db,'users').get(row.userId)
            if (name === 'posts') {
              row.postLikes = [...collection(db,'postLikes').values()].filter(like=>like.postId===row.id)
              row.comments = [...collection(db,'comments')].filter(([,c])=>c.postId===row.id).map(([id,c])=>({...c,id,user:collection(db,'users').get(c.userId)}))
            }
          }
          resolve({data:single ? rows[0] : rows,error:null})
        } catch (error) { reject(error) }
      }
    }
  }
}

