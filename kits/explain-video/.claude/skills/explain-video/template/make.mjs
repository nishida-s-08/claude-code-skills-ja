import { execFileSync, spawn } from 'node:child_process'
import { once } from 'node:events'
import fs from 'node:fs'
import http from 'node:http'
import puppeteer from 'puppeteer-core'

const FPS = 24
const story = JSON.parse(fs.readFileSync('story.json', 'utf8'))
fs.mkdirSync('tmp', { recursive: true })
const ff = (...a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a])

// 1. 台詞を1文ずつ声にして、長さを測る（声のあとに0.35秒の間を足す）
let t = 0
const times = story.map((v, i) => {
  execFileSync('say', ['-v', 'Kyoko', '-o', `tmp/${i}.aiff`, v.text])
  ff('-i', `tmp/${i}.aiff`, '-af', 'apad=pad_dur=0.35', '-ar', '48000', '-ac', '1', `tmp/${i}.wav`)
  const sec = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `tmp/${i}.wav`])
  return { ...v, from: t, to: (t += sec) }
})
fs.writeFileSync('tmp/list.txt', times.map((_, i) => `file '${i}.wav'`).join('\n'))
ff('-f', 'concat', '-i', 'tmp/list.txt', '-c', 'copy', 'tmp/voice.wav')
const frames = Math.round(t * FPS)

// 2. 場面を1コマずつ描いて、届いた画像をそのまま ffmpeg へ流す
const enc = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', FPS, '-c:v', 'mjpeg', '-i', '-',
  '-i', 'tmp/voice.wav', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', 'out.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] })
const type = { html: 'text/html', js: 'text/javascript', json: 'application/json' }
const server = http.createServer(async (q, s) => {
  if (q.url === '/frame') {
    const parts = []; for await (const c of q) parts.push(c)
    if (!enc.stdin.write(Buffer.concat(parts))) await once(enc.stdin, 'drain')
    return s.end()
  }
  if (q.url === '/times.json') return s.end(JSON.stringify({ times, frames }))
  const file = q.url === '/' ? 'index.html' : q.url === '/scene.js' ? 'scene.js'
    : /^\/three\/[\w.]+\.js$/.test(q.url) ? 'node_modules/three/build/' + q.url.slice(7) : null
  if (!file) return s.writeHead(404).end()
  s.writeHead(200, { 'Content-Type': type[file.split('.').at(-1)] }).end(fs.readFileSync(file))
}).listen(0, '127.0.0.1')
await once(server, 'listening')

const browser = await puppeteer.launch({ channel: 'chrome', protocolTimeout: 0 })
const page = await browser.newPage()
page.on('pageerror', (e) => console.error(e.message))
await page.goto(`http://127.0.0.1:${server.address().port}/`)
await page.waitForFunction('window.ready')
await page.evaluate(() => exportFrames())
await browser.close(); server.close(); enc.stdin.end(); await once(enc, 'close')
console.log(`out.mp4：${t.toFixed(2)}秒・${frames}コマ`)
