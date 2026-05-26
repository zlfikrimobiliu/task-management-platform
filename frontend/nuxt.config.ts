export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  srcDir: 'src',
  devtools: { enabled: true },
  devServer: {
    host: '127.0.0.1',
    port: 3000,
  },
  typescript: {
    tsConfig: {
      include: ['../tests/**/*'],
    },
  },
  css: ['~/assets/css/main.css'],
  nitro: {
    devProxy: {
      '/api': {
        target: 'http://127.0.0.1:8000/api',
        changeOrigin: true,
      },
    },
  },
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || '/api',
      sseUrl: process.env.NUXT_PUBLIC_SSE_URL || '/api/stream/tasks',
      enableSse: process.env.NUXT_PUBLIC_ENABLE_SSE === '1',
    },
  },
  app: {
    head: {
      title: 'Task Management',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'Task management platform' },
      ],
    },
  },
})
