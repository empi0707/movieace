import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const injectAds = () => ({
  name: 'inject-ads',
  transformIndexHtml(html: string) {
    const ads = readFileSync(resolve(process.cwd(), 'src/ads.html'), 'utf8').trim()
    if (!ads) return html

    return html.replace('</body>', `  ${ads}\n  </body>`)
  },
})

// Let static servers resolve /movies/ without a Vue Router rewrite.
const moviesEntry: Plugin = {
  name: 'movies-entry',
  enforce: 'post',
  generateBundle(_, bundle) {
    const index = bundle['index.html']
    if (index?.type !== 'asset') this.error('Missing index.html in Vite output')
    this.emitFile({ type: 'asset', fileName: 'movies/index.html', source: index.source })
  },
}

export default defineConfig({
  plugins: [vue(), injectAds(), moviesEntry],
})
