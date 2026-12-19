import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
 build:{rollupOptions:{input:'portal.html'}},
 plugins:[react(),{name:'portal-paths',configureServer(server){
  server.middlewares.use((req,res,next)=>{
   const path=req.url.split('?')[0]
   if(req.headers.accept?.includes('text/html')&&path!=='/'&&!path.includes('.'))req.url='/portal.html'
   next()
  })
 }}]
})
