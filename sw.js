// The packager stamps a fresh revision when the app shell changes.
const revision='fcdb097a3666'
const prefix='routine:'+self.registration.scope+':'
const version=prefix+revision
const files=['./','manifest.webmanifest','icon180.png','icon192.png','icon512.png']
const urls=files.map(name=>new URL(name,self.registration.scope).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload',redirect:'error'})))
 const html=await (await cache.match(urls[0])).text()
 if(!html.includes('data-routine="'+revision+'"'))throw Error('Incomplete Routine release')
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET')return
 const url=new URL(request.url)
 url.search=''
 const asset=url.href===new URL('index.html',self.registration.scope).href?urls[0]:url.href
 if(!urls.includes(asset))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  return await cache.match(asset)||fetch(request)
 })())
})
self.addEventListener('message',e=>{if(e.data==='revision')e.source.postMessage({routineRevision:revision})})
