const SIGNATURES = [
  { mime: 'image/jpeg', ext: 'jpg', bytes: [0xff, 0xd8, 0xff] },
  { mime: 'image/png', ext: 'png', bytes: [0x89, 0x50, 0x4e, 0x47] },
]

const MAX_SIZE = 2 * 1024 * 1024 // 2 MB, storage bucket ki limit ke barabar

function readHeader(file, length) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Uint8Array(reader.result))
    reader.onerror = () => reject(new Error('Could not read the file.'))
    reader.readAsArrayBuffer(file.slice(0, length))
  })
}

function matchesSignature(bytes, signature) {
  return signature.bytes.every((byte, index) => bytes[index] === byte)
}

// WEBP files "RIFF....WEBP" se shuru hote hain
function isWebp(bytes) {
  const riff = [0x52, 0x49, 0x46, 0x46]
  const webp = [0x57, 0x45, 0x42, 0x50]
  return riff.every((b, i) => bytes[i] === b) && webp.every((b, i) => bytes[i + 8] === b)
}

// Asli file bytes check karte hain, sirf naam ya browser ke MIME type par bharosa nahi
export async function validateImageFile(file) {
  if (!file) return { valid: false, error: 'Please choose an image.' }
  if (file.size > MAX_SIZE) return { valid: false, error: 'Image must be 2 MB or smaller.' }

  const bytes = await readHeader(file, 12)

  if (isWebp(bytes)) return { valid: true, extension: 'webp' }

  for (const signature of SIGNATURES) {
    if (matchesSignature(bytes, signature)) return { valid: true, extension: signature.ext }
  }

  return { valid: false, error: 'File must be a JPG, PNG or WEBP image.' }
}