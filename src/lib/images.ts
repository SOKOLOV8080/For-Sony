import { supabase } from './supabase'
import { uid } from './utils'

export type Bucket = 'avatars' | 'memories' | 'ideas'

/** Уменьшает фото в браузере: телефонные снимки по 5–10 МБ превращаются в ~300 КБ. */
export async function compressImage(file: File, maxSide = 1600, quality = 0.82): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => null)
  if (!bitmap) throw new Error('Не удалось прочитать фото. Попробуй JPG или PNG.')
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Не удалось обработать фото')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close?.()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
  if (!blob) throw new Error('Не удалось сжать фото')
  return blob
}

export interface UploadResult {
  url: string
  path: string
}

export async function uploadImage(
  bucket: Bucket,
  folder: string,
  file: File,
  opts: { maxSide?: number; name?: string } = {},
): Promise<UploadResult> {
  if (!file.type.startsWith('image/')) throw new Error('Выбери файл с изображением')
  const blob = await compressImage(file, opts.maxSide ?? 1600)
  const path = `${folder}/${opts.name ?? uid() + uid()}-${Date.now()}.jpg`
  const { error } = await supabase.storage.from(bucket).upload(path, blob, {
    contentType: 'image/jpeg',
    cacheControl: '31536000',
  })
  if (error) {
    if (/bucket not found/i.test(error.message))
      throw new Error('Хранилище не настроено: выполни supabase/migration_002.sql в SQL Editor')
    throw new Error(error.message)
  }
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return { url: data.publicUrl, path }
}

export async function removeFile(bucket: Bucket, path: string) {
  await supabase.storage.from(bucket).remove([path])
}

/** Путь файла внутри бакета по его публичной ссылке */
export function pathFromUrl(bucket: Bucket, url: string | null | undefined) {
  if (!url) return null
  const marker = `/object/public/${bucket}/`
  const i = url.indexOf(marker)
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length).split('?')[0])
}
