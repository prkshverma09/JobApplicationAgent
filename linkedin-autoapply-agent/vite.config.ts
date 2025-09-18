import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { crx, defineManifest } from '@crxjs/vite-plugin'

// Cast to a specific type to avoid TypeScript errors if the `crx` types are not perfectly aligned.
const manifest = defineManifest({
  manifest_version: 3,
  name: 'LinkedIn AutoApply Agent',
  version: '1.0.0',
  description: 'Automates job applications on LinkedIn based on user preferences.',
  permissions: [
    'storage',
    'notifications',
    'activeTab',
    'scripting'
  ],
  background: {
    service_worker: 'src/background.ts',
    type: 'module'
  },
  content_scripts: [
    {
      matches: ['https://*.linkedin.com/*'],
      js: ['src/content.ts']
    }
  ],
  action: {
    default_popup: 'index.html'
  },
  options_page: 'options.html'
});


// https://vite.dev/config/
export default defineConfig({
  plugins: [
    svelte(),
    crx({ manifest }),
  ],
})
