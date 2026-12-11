// Separate generated registry; reuse existing quota, reservations and immutable upload pipeline.
import fs from 'node:fs';import path from 'node:path';import {spawnSync} from 'node:child_process';
import {ROOT,upload} from './r2/media-pipeline.mjs';
import {loadR2Config} from './r2/r2-env.mjs';
import {sha256,mediaIdFor,objectKeyFor,publicUrlFor,imageDimensions,validateRegistry} from './r2/media-lib.mjs';
const dir=path.join(ROOT,'artifacts/perf-variants');
const registryPath=path.join(dir,'registry.json');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const write=(p,o)=>fs.writeFileSync(p,JSON.stringify(o,null,2)+'\n');
const base=read(path.join(ROOT,'data/media-registry.json'));
const wanted=/^(shared\/(?:editorial-image-[346]|hero-yachts)\.|agents\/katya-molina\/katya-molina-portrait\.)/;
const mode=process.argv[2];
if(!['prepare','dry-run','upload'].includes(mode))throw Error('Use prepare, dry-run or upload');
fs.mkdirSync(dir,{recursive:true});
if(mode==='prepare'){
 if(fs.existsSync(registryPath))throw Error('Existing variant registry: retain for resumable upload, do not overwrite');
 const objects=[];
 for(const o of base.objects.filter(o=>wanted.test(o.objectKey)&&o.uploadStatus==='VERIFIED'&&o.rightsStatus==='APPROVED_FOR_PUBLIC_UPLOAD')){
  const res=await fetch(o.publicUrl,{redirect:'error',signal:AbortSignal.timeout(30000)});
  if(!res.ok)throw Error('Source download failed '+o.mediaId);
  const bytes=Buffer.from(await res.arrayBuffer());
  if(bytes.length!==o.bytes||sha256(bytes)!==o.sha256)throw Error('Source integrity failed '+o.mediaId);
  const src=path.join(dir,o.mediaId+'.source');fs.writeFileSync(src,bytes);
  for(const w of [...new Set([480,768,1280].map(w=>Math.min(w,o.width)))]){
   const dst=path.join(dir,o.mediaId+'-'+w+'.webp');
   const p=spawnSync('python',[path.join(ROOT,'scripts/encode-webp.py'),src,dst,String(w)],{stdio:'inherit'});
   if(p.status!==0)throw Error('Pillow encoder failed');
   const b=fs.readFileSync(dst),hash=sha256(b),d=imageDimensions(b,'image/webp');
   if(!d||d.width>w)throw Error('Invalid encoded dimensions');
   if(b.length>=o.bytes)continue;
   if(objects.some(x=>x.sha256===hash))continue;
   const prefix=o.objectKey.slice(0,o.objectKey.lastIndexOf('/')+1);
   const key=objectKeyFor({prefix,name:o.mediaId+'-'+d.width+'w',hash,ext:'webp'});
   objects.push({...o,mediaId:mediaIdFor(hash),parentMediaId:o.mediaId,parentUrl:o.publicUrl,objectKey:key,publicUrl:publicUrlFor(base.publicBaseUrl,key),localPaths:[path.relative(ROOT,dst).replaceAll('\\','/')],mimeType:'image/webp',bytes:b.length,...d,sha256:hash,uploadStatus:'PENDING',uploadedAt:null,verifiedAt:null,usages:[]});
  }
  fs.unlinkSync(src);
 }
 if(new Set(objects.map(o=>o.parentMediaId)).size!==5)throw Error('Expected variants for all five approved originals');
 const registry={...base,objects,items:[],external:[],projectManifests:[],wordpressImport:[]};
 const errors=validateRegistry(registry);if(errors.length)throw Error(errors.join('\n'));
 write(registryPath,registry);console.log(JSON.stringify({objects:objects.length,bytes:objects.reduce((n,o)=>n+o.bytes,0),registry:registryPath},null,2));
}else{
 const config=loadR2Config();config.upload={...config.upload,registry:registryPath,checkpoint:path.join(dir,'upload-checkpoint.json'),outDir:dir};
 const summary=await upload({config,dryRun:mode==='dry-run'});
 console.log(JSON.stringify(summary,null,2));
 if(mode==='upload'){
  const reg=read(registryPath),proof=read(path.join(dir,'public-verification.json'));
  if(!proof.pass||reg.objects.some(o=>o.uploadStatus!=='VERIFIED'))throw Error('Incomplete variant verification; do not activate');
 }
}
