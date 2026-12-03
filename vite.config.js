// Builds only the 3D option panels (src/ui3d.js, on pmndrs uikit) into js/ui3d.js. The pages themselves stay
// plain static HTML. 'three' stays external: the bundle uses the same Three.js the page loads through its import
// map (js/vendor/three.module.min.js), so the panels and the scenes share one renderer.
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'js',
    emptyOutDir: false,
    target: 'es2022',
    lib: { entry: 'src/ui3d.js', formats: ['es'], fileName: () => 'ui3d.js' },
    rollupOptions: {
      external: ['three'],
      output: { chunkFileNames: 'ui3d/[name]-[hash].js' },
    },
  },
});
