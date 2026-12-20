import {readFileSync} from 'node:fs'
import {defineConfig} from 'vite'
import {viteSingleFile} from 'vite-plugin-singlefile'

export default defineConfig(({mode})=>({
  base:'./',
  plugins:[
    {
      name:'groom-invitation',
      transformIndexHtml:{
        order:'pre',
        handler(html,ctx){
          if(!ctx.filename.endsWith('groom.html'))return html
          return readFileSync(new URL('./index.html',import.meta.url),'utf8')
            .replace('<html lang="en">','<html lang="en" data-side="groom">')
            .replaceAll('Riya &amp; Rishab','Rishab &amp; Riya')
            .replaceAll('Riya & Rishab','Rishab & Riya')
            .replaceAll('Riya and Rishab','Rishab and Riya')
            .replace('property="og:url" content="https://riyawedsrishab.vercel.app/"','property="og:url" content="https://riyawedsrishab.vercel.app/groom.html"')
            .replaceAll('riya-rishab-share.jpg','rishab-riya-share.jpg')
            .replaceAll('/crest.webp','/groom-crest.webp')
            .replace('/favicon.png','/groom-favicon.png')
            .replace('/apple-touch-icon.png','/groom-touch-icon.png')
        }
      }
    },
    ...(mode==='preview'?[viteSingleFile()]:[])
  ],
  build:{outDir:mode==='preview'?'preview':'dist',rollupOptions:{input:mode==='preview'?'index.html':['index.html','groom.html']}},
  esbuild:{jsx:'automatic'}
}))
