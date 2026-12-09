export const useUser = () => ({ user: sessionStorage.getItem('hicrush-demo-session') ? { id: 'rito-local' } : null })
export const useClerk = () => ({
  signOut() {
    sessionStorage.removeItem('hicrush-demo-session')
    history.replaceState(null, "", location.pathname)
    location.reload()
  }
})
export const UserButton = () => null

export function SignIn() {
  function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    if (form.elements.username.value.trim() !== 'rito-demo' || form.elements.password.value !== 'SocialDemo-123') {
      form.querySelector('output').textContent = 'Нэвтрэх нэр эсвэл нууц үгээ шалгана уу.'
      return
    }
    sessionStorage.setItem('hicrush-demo-session', 'active')
    history.replaceState(null, '', location.pathname)
    location.reload()
  }
  return <form onSubmit={submit} style={{background:'white', padding:32, borderRadius:16, display:'grid', gap:14, color:'#17213a'}}>
    <h2>Hicrush-Social · Тест нэвтрэлт</h2>
    <p>rito-demo / SocialDemo-123</p>
    <label>Нэвтрэх нэр <input name="username" required autoComplete="off" style={{border:'1px solid #aaa'}} /></label>
    <label>Нууц үг <input name="password" type="password" required autoComplete="off" style={{border:'1px solid #aaa'}} /></label>
    <button style={{background:'#5046ce',color:'white',padding:10,borderRadius:6}}>Нэвтрэх</button>
    <output aria-live="polite" />
  </form>
}

