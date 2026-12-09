// Configuración de compilación.
// npm run build         -> carpeta estática en dist/ (para alojar en el dominio del CFIA)
// npm run build:single  -> un único index.html autocontenido en dist-single/ (para cargarlo como archivo local en la app)
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => {
  const single = mode === 'single';
  return {
    base: './',
    plugins: single ? [viteSingleFile({ removeViteModuleLoader: true })] : [],
    build: {
      target: 'es2020',
      outDir: single ? 'dist-single' : 'dist',
      chunkSizeWarningLimit: 2000,
      assetsInlineLimit: single ? 100000000 : 4096,
    },
  };
});
