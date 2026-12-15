// Загружает фотографии направлений в public/images.
// Запуск: node scripts/fetch-images.cjs
const https = require('https')
const fs = require('fs')
const path = require('path')

const outDir = path.join(__dirname, '..', 'public', 'images')
fs.mkdirSync(outDir, { recursive: true })

// Источник — Unsplash (лицензия Unsplash License, свободно для демо-прототипа).
const images = [
  ['paris.jpg', 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=900&q=80'],
  ['rome.jpg', 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=900&q=80'],
  ['bali.jpg', 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=900&q=80'],
  ['olkhon.jpg', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=900&q=80'],
  ['china.jpg', 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=900&q=80'],
  ['dubai.jpg', 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=900&q=80'],
  ['hero-paris.jpg', 'https://images.unsplash.com/photo-1431274172761-fca41d930114?w=400&q=80'],
  ['hero-rome.jpg', 'https://images.unsplash.com/photo-1531572753322-ad063cecc140?w=400&q=80'],
  ['hero-bali.jpg', 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=400&q=80'],
  ['hero-olkhon.jpg', 'https://images.unsplash.com/photo-1521336575822-6da63fb45455?w=400&q=80'],
]

function download([name, url], attempt = 1) {
  return new Promise((resolve) => {
    const req = https.get(
      url,
      { headers: { 'User-Agent': 'TravelPulseDemo/1.0' }, timeout: 20000 },
      (res) => {
        if (res.statusCode !== 200) {
          console.log(`✗ ${name}: HTTP ${res.statusCode}`)
          res.destroy()
          return resolve(false)
        }
        const chunks = []
        res.on('data', (c) => chunks.push(c))
        res.on('end', () => {
          const buf = Buffer.concat(chunks)
          if (buf.length < 5000) {
            console.log(`✗ ${name}: слишком маленький файл (${buf.length} Б)`)
            return resolve(false)
          }
          fs.writeFileSync(path.join(outDir, name), buf)
          console.log(`✓ ${name}: ${(buf.length / 1024).toFixed(0)} КБ`)
          resolve(true)
        })
      },
    )
    req.on('timeout', () => {
      req.destroy()
      if (attempt < 3) return resolve(download([name, url], attempt + 1))
      console.log(`✗ ${name}: таймаут`)
      resolve(false)
    })
    req.on('error', (e) => {
      if (attempt < 3) return resolve(download([name, url], attempt + 1))
      console.log(`✗ ${name}: ${e.message}`)
      resolve(false)
    })
  })
}

;(async () => {
  const results = []
  for (const image of images) {
    results.push(await download(image))
  }
  const failed = results.filter((r) => !r).length
  console.log(`\nГотово: ${results.length - failed} из ${results.length}`)
  process.exitCode = failed ? 1 : 0
})()
