// Version Windows. Attend Electron win32-x64 dans /tmp/el.zip ; npm i pe-library resedit
import fs from'fs';import{execFileSync as x}from'child_process';import*as PE from'pe-library';import*as RE from'resedit';
const D='/tmp/pq/Jojo Combat',N='Jojo Combat';fs.rmSync('/tmp/pq',{recursive:true,force:true});fs.mkdirSync(D,{recursive:true});x('python3',['-c',`import zipfile;zipfile.ZipFile('/tmp/el.zip').extractall(${JSON.stringify(D)})`]);
for(const f of fs.readdirSync(D+'/locales'))if(!['fr.pak','en-US.pak'].includes(f))fs.unlinkSync(D+'/locales/'+f);
fs.rmSync(D+'/resources/default_app.asar',{force:true});const A=D+'/resources/app';fs.cpSync(new URL('exe',import.meta.url).pathname,A,{recursive:true});fs.rmSync(A+'/icone.png',{force:true});fs.cpSync(new URL('../jeu',import.meta.url).pathname,A+'/jeu',{recursive:true});
const e=PE.NtExecutable.from(fs.readFileSync(D+'/electron.exe')),r=PE.NtExecutableResource.from(e),ic=RE.Data.IconFile.from(fs.readFileSync(new URL('exe/icone.ico',import.meta.url).pathname));
for(const g of RE.Resource.IconGroupEntry.fromEntries(r.entries))RE.Resource.IconGroupEntry.replaceIconsForResource(r.entries,g.id,g.lang,ic.icons.map(i=>i.data));
const v=RE.Resource.VersionInfo.fromEntries(r.entries)[0];v.setFileVersion(2,0,0,0);v.setProductVersion(2,0,0,0);for(const l of v.getAllLanguagesForStringValues())v.setStringValues(l,{ProductName:N,FileDescription:N,CompanyName:'',InternalName:N,OriginalFilename:N+'.exe'});v.outputToResourceEntries(r.entries);r.outputResource(e);fs.writeFileSync(`${D}/${N}.exe`,Buffer.from(e.generate()));fs.unlinkSync(D+'/electron.exe');
fs.writeFileSync(D+'/LISEZ-MOI.txt','\ufeff'+`JOJO COMBAT

Pour jouer : double-clique sur "Jojo Combat.exe" (garde tous les fichiers dans ce dossier).
Si Windows affiche "Windows a protégé votre ordinateur" : clique sur "Informations complémentaires", puis "Exécuter quand même". Le jeu n'est pas signé, c'est normal.

Joueur 1 (clavier français)
  ZQSD ou flèches : bouger    U I O : poings faible, moyen, fort    J K L : pieds faible, moyen, fort
  H : coup spécial facile     Y : attaque spéciale                  G : projection     Échap : pause
Joueur 2
  Flèches : bouger            Pavé 4 5 6 : poings                   Pavé 1 2 3 : pieds
  Pavé 0 : coup spécial       Pavé + : attaque spéciale             Pavé . : projection
Manettes (une ou deux, type Xbox)
  X Y RB : poings   A B RT : pieds   LB : coup spécial   LT : attaque spéciale   Start : pause

Si le jeu n'est pas fluide : Options, Qualité d'image, Moyenne ou Basse.
`.replace(/\n/g,'\r\n'));
