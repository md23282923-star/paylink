import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const BUILD_ID = String(Date.now());

function versionJsonPlugin() {
  return {
    name: 'paylink-version-json',
    closeBundle() {
      const outDir = path.resolve(process.cwd(), 'dist');
      if (fs.existsSync(outDir)) {
        fs.writeFileSync(
          path.join(outDir, 'version.json'),
          JSON.stringify({ version: BUILD_ID }),
          'utf-8'
        );
      }
    },
  };
}

export default defineConfig({
  base: './',
  define: {
    __APP_BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  plugins: [react(), tailwindcss(), versionJsonPlugin()],
});
