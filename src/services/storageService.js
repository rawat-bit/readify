import { supabase } from '../lib/supabase.js'

const BUCKET = 'book-covers'

export async function uploadBookCover(file, extension) {
  // Filename hum khud generate karte hain (user ke original naam se nahi),
  // taaki koi galat extension wala naam na bhej sake
  const path = `${crypto.randomUUID()}.${extension}`

  const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
    contentType: file.type,
    upsert: false,
  })
  if (error) throw new Error('Could not upload the image. Please try again.')

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return { url: data.publicUrl, path }
}

export async function deleteBookCoverByUrl(url) {
  if (!url) return
  const path = url.split('/').pop()
  if (!path) return
  await supabase.storage.from(BUCKET).remove([path])
}