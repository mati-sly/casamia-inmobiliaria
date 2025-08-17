import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    open: false,
    proxy: {
      '/crudpropiedades.php': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false,
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            console.log('🔄 Proxying:', req.url, '→', options.target + req.url);
          });
        }
      },
      '/usuarioPropiedades.php': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/gestor.php': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/registro_consulta.php': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/login_consulta.php': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/registro_usuario.php': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/crudusuarios.php': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/index.php': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/setup': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/propiedades': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/IMG': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/css': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      },
      '/js': {
        target: 'http://192.168.1.17',
        changeOrigin: true,
        secure: false
      }
    }
  }
})