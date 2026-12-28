# Refait la liste des fichiers gardés hors ligne (à lancer après chaque changement dans jeu/)
import os,hashlib,json
J=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','jeu');L=[];h=hashlib.sha1()
for d,_,F in sorted(os.walk(J)):
    for f in sorted(F):
        p=os.path.relpath(os.path.join(d,f),J)
        if p in('hors-ligne.js',) or 'LICENSE' in p:continue
        L.append(p);h.update(p.encode()+open(os.path.join(J,p),'rb').read())
open(os.path.join(J,'hors-ligne.js'),'w').write("""// Jeu disponible sans internet. Fichier fabriqué par sources/liste.py
const V='jojo-combat-%s',L=%s;
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(async c=>{for(let i=0;i<L.length;i+=8)await Promise.all(L.slice(i,i+8).map(async f=>{const r=await fetch(f,{cache:'no-cache'});if(!r.ok)throw Error(f);await c.put(f,r)}))}))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('jojo-combat-')&&n!==V).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith((async()=>{const c=await caches.open(V),k=u.pathname.endsWith('/')?new URL('index.html',u).href:u.origin+u.pathname;const m=await c.match(k);if(m)return m;return fetch(e.request)})())});
"""%(h.hexdigest()[:10],json.dumps(L)))
print(len(L),'fichiers')
