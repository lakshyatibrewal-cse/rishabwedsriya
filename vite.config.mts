import {defineConfig} from 'vite'
import {viteSingleFile} from 'vite-plugin-singlefile'

export default defineConfig(({mode})=>({
  base:'./',
  plugins:[
    {
      name:'invitation-share-origin',
      transformIndexHtml(html){
        const host=process.env.VERCEL_PROJECT_PRODUCTION_URL
        return host ? html.replaceAll('https://rishabwedsriya.vercel.app','https://'+host) : html
      }
    },
    ...(mode==='preview'?[viteSingleFile()]:[])
  ],
  build:{outDir:mode==='preview'?'preview':'dist'},
  esbuild:{jsx:'automatic'}
}))
