import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Tells the service worker which files make up this release, so it can store them all.
function offlineFiles() {
  let outDir
  let built = []

  return {
    name: 'offline-files',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir)
    },
    writeBundle(_options, bundle) {
      built = Object.keys(bundle).filter((file) => file !== 'index.html')
    },
    closeBundle() {
      const files = [...built, 'logo.png', 'icon-192.png', 'icon-512.png', 'manifest.json'].sort()
      const hash = createHash('sha256')
      for (const file of ['index.html', ...files]) hash.update(file).update(fs.readFileSync(path.join(outDir, file)))
      const release = { version: hash.digest('hex').slice(0, 10), files: files.map((file) => `/${file}`) }
      const worker = path.join(outDir, 'sw.js')
      fs.writeFileSync(worker, `self.__RELEASE = ${JSON.stringify(release)}\n${fs.readFileSync(worker, 'utf8')}`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), offlineFiles()],
})
