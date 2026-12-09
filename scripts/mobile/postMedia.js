export function postMediaType(file) {
  const uri = typeof file === 'string' ? file : file?.uri
  if (typeof uri !== 'string' || !uri) return null

  if (file.type === 'image' || file.type === 'livePhoto') return 'image'
  if (file.type === 'video' || file.type === 'pairedVideo') return 'video'
  const mime = file.mimeType?.split('/')[0]
  if (mime === 'image' || mime === 'video') return mime

  const path = uri.split(/[?#]/)[0]
  if (path.includes('postImages') || /\.(png|jpe?g|gif|webp|heic|heif|avif)$/i.test(path)) return 'image'
  if (path.includes('postVideos') || /\.(mp4|mov|m4v|webm|3gp)$/i.test(path)) return 'video'
  return null
}
