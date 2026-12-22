import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const tasks = [
  {
    label: 'Test RIA e Bussola',
    args: ['--test', 'test/ria-v2.test.mjs', 'test/ria-answers.test.mjs', 'scripts/compass.test.mjs'],
  },
  {
    label: 'Test Stripe simulati',
    args: ['--test', 'scripts/stripe-integration.test.mjs'],
  },
  {
    label: 'Test backend workbook simulato',
    args: ['scripts/test-workbook-backend.mjs'],
  },
  {
    label: 'Build Vite',
    args: ['node_modules/vite/bin/vite.js', 'build'],
  },
  {
    label: 'Prerender delle pagine pubbliche',
    args: ['scripts/prerender.mjs'],
  },
  {
    label: 'Verifica SEO',
    args: ['scripts/verify-seo.mjs'],
  },
  {
    label: 'Audit SEO approfondito',
    args: ['scripts/audit-seo-deep.mjs', '--strict'],
  },
  {
    label: 'Verifica publisher Meta simulata',
    args: ['scripts/verify-meta-publisher.mjs'],
  },
]

for (const task of tasks) {
  console.log(`\n=== ${task.label} ===`)
  const result = spawnSync(process.execPath, task.args, {
    cwd: root,
    env: process.env,
    stdio: 'inherit',
  })
  if (result.status !== 0) {
    console.error(`\nVerifica interrotta: ${task.label}.`)
    process.exit(result.status || 1)
  }
}

const port = await new Promise((resolvePort, reject) => {
  const server = createServer()
  server.once('error', reject)
  server.listen(0, '127.0.0.1', () => {
    const address = server.address()
    server.close(() => resolvePort(address.port))
  })
})

console.log('\n=== Anteprima HTTP locale ===')
const preview = spawn(process.execPath, [
  'node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', String(port),
], { cwd: root, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] })
let previewOutput = ''
preview.stdout.on('data', (chunk) => { previewOutput += chunk })
preview.stderr.on('data', (chunk) => { previewOutput += chunk })

try {
  let ready = false
  for (let attempt = 0; attempt < 30 && preview.exitCode === null; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`, { signal: AbortSignal.timeout(1000) })
      if (response.status === 200) { ready = true; break }
    } catch {}
    await new Promise((resolveWait) => setTimeout(resolveWait, 200))
  }
  if (!ready) throw new Error(`server non pronto. ${previewOutput.trim()}`)

  const checks = [
    ['/', 'text/html'],
    ['/incontro-gratuito/', 'text/html'],
    ['/bussola-dei-valori/', 'text/html'],
    ['/area-clienti/accesso/', 'text/html'],
    ['/area-clienti/', 'text/html'],
    ['/media/video-benvenuto-incontro-gratuito.mp4', 'video/mp4'],
    ['/media/video-indicazioni-guida.mp4', 'video/mp4'],
  ]
  for (const [route, expectedType] of checks) {
    const response = await fetch(`http://127.0.0.1:${port}${route}`, {
      method: route.endsWith('.mp4') ? 'HEAD' : 'GET',
      signal: AbortSignal.timeout(5000),
    })
    const type = response.headers.get('content-type') || ''
    if (response.status !== 200 || !type.includes(expectedType)) {
      throw new Error(`${route}: HTTP ${response.status}, Content-Type ${type || 'assente'}`)
    }
    console.log(`HTTP 200  ${route}`)
  }
} catch (error) {
  console.error(`Anteprima locale non valida: ${error.message}`)
  preview.kill()
  process.exit(1)
} finally {
  if (preview.exitCode === null) preview.kill()
}

console.log('\nVerifica completa riuscita: test, build, controlli e anteprima HTTP superati.')
