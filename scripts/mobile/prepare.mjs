import { cp, readFile, writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const source = fileURLToPath(new URL('../../../Rito-Demo-Sources/hi-crush-app/',import.meta.url))
export const runtime = join(source,'../.runtime/hi-crush-sdk58')
await mkdir(runtime,{recursive:true})
for (const folder of ['app','components','contexts','assets','services','helpers','constants','patches','tsconfig.json','app.json'])
  await cp(join(source,folder),join(runtime,folder),{recursive:true})
await mkdir(join(runtime,'lib'),{recursive:true})
await cp(new URL('./store.js',import.meta.url),join(runtime,'lib/demoStore.js'))
for (const file of ['firebase','supabase'])
  await writeFile(join(runtime,'lib',file+'.js'),"export * from './demoStore'\n")
async function edit(file, update) {
  const path = join(runtime,file)
  await writeFile(path,update(await readFile(path,'utf8')))
}
for(const file of ['app/_layout.jsx','app/login.jsx','app/signUp.jsx','app/(main)/profile.jsx','contexts/AuthContext.js','services/userService.js','services/postService.js','services/followService.js']) {
  const path = file.includes('(main)') ? '../../lib/demoStore' : '../lib/demoStore'
  await edit(file, code=>code.replaceAll(/firebase\/(auth|firestore)/g,path))
}
await edit('app/signUp.jsx',code=>code.replace(/email,\s*password\s*\)/,'email, password, name)'))
await edit('services/postService.js',code=>"import {supabase} from '../lib/supabase'\n"+code.replace('...doc.data()','postLikes: [], comments: [], ...doc.data()'))
await edit('app/(main)/newPost.jsx',code=>code.replace('useState(file)','useState(null)'))
await writeFile(join(runtime,'constants/index.js'),"export const supabaseUrl = ''\n")
await edit('services/imageService.js',code=>code.replace(/`\$\{supabaseUrl\}.*?\$\{filePath\}`/,'(filePath.uri || filePath)').replace(/const fileExt[\s\S]*?return \{ success: true, data: data.path \};/,'return { success: true, data: fileUri };'))
await writeFile(join(runtime,'components/RichTextEditor.web.jsx'),`
import React from 'react'
export default function Editor({onChange}) {
  return <textarea aria-label="Post" placeholder="What's on your mind?" rows={8} onChange={e=>onChange(e.target.value)} />
}`)
await edit('app/_layout.jsx',code=>code.replace("import { LogBox }","import { Alert, Platform, LogBox }").replace('LogBox.ignoreLogs',`
if (Platform.OS === 'web') Alert.alert = (title,message,buttons) => {
  if (buttons?.length) { if (window.confirm(message)) buttons.at(-1)?.onPress?.() }
  else window.alert(message || title)
}
LogBox.ignoreLogs`))
await writeFile(join(runtime,'app.config.js'),`
module.exports = ({config}) => ({
  ...config, web: {...config.web, output: 'single'},
  experiments: {...config.experiments, ...(process.env.RITO_WEB_EXPORT ? {baseUrl:'/demos/hi-crush-app'} : {})}
})`)

await cp(new URL('./demo-package.json',import.meta.url), join(runtime,'package.json'))
await cp(new URL('./demo-package-lock.json',import.meta.url), join(runtime,'package-lock.json'))
await cp(new URL('./Video.jsx',import.meta.url), join(runtime,'components/DemoVideo.jsx'))
await cp(new URL('./postMedia.js',import.meta.url), join(runtime,'lib/postMedia.js'))
await edit('components/PostCard.jsx',code=>"import { postMediaType } from '../lib/postMedia'\n"+code
  .replace("'expo-av'", "'./DemoVideo'")
  .replace("item?.file && item?.file?.includes('postImages')", "postMediaType(item?.file) === 'image'")
  .replace("item?.file && item?.file?.includes('postVideos')", "postMediaType(item?.file) === 'video'"))
await edit('app/(main)/newPost.jsx',code=>code.replace("'expo-av'", "'../../components/DemoVideo'"))
