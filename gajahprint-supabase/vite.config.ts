import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
// base './' supaya hasil build bisa ditaruh di subfolder server klien / GitHub Pages tanpa ubah config
export default defineConfig({plugins:[react()],base:'./'});
