// Publish only after every uploaded asset matches the completed local build.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const version=require('../package.json').version,tag='v'+version;
const repo=process.env.GITHUB_REPOSITORY,token=process.env.GH_TOKEN;
if(!repo||!token)throw Error('Release credentials are required');
const base='https://api.github.com/repos/'+repo;
const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json'};
async function api(route,method='GET',body){
 const r=await fetch(base+route,{method,headers:{...headers,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
 if(!r.ok)throw Error(method+' '+route+': '+r.status+' '+await r.text());
 return r.status===204?null:r.json();
}
async function main(){
 const files=fs.readdirSync('dist').filter(n=>/^ZLHRS-.*\.(zip|exe|blockmap)$/.test(n)||['latest.yml','SHA256SUMS.txt'].includes(n));
 if(files.length!==7)throw Error('Expected seven release files');
 const assets=files.map(name=>{const bytes=fs.readFileSync(path.join('dist',name));return {name,size:bytes.length,digest:'sha256:'+crypto.createHash('sha256').update(bytes).digest('hex')}});
 const releases=await api('/releases?per_page=100');
 let release=releases.find(r=>r.tag_name===tag);
 if(release&&!release.draft)throw Error('This version is already published; bump the version instead');
 if(!release)release=await api('/releases','POST',{tag_name:tag,target_commitish:process.env.GITHUB_SHA,name:'ZLHRS Theme Studio '+version,body:fs.readFileSync('docs/RELEASE-'+version+'.md','utf8'),draft:true});
 const matches=(a,b)=>a&&a.state==='uploaded'&&a.size===b.size&&a.digest===b.digest;
 for(const local of assets){
  let complete=false;
  for(let attempt=0;attempt<4&&!complete;attempt++){
   const current=await api('/releases/'+release.id);if(!current.draft)throw Error('Release unexpectedly published during upload');
   const existing=current.assets.find(a=>a.name===local.name);
   if(matches(existing,local)){complete=true;break;}
   if(existing)await api('/releases/assets/'+existing.id,'DELETE');
   try{
    const r=await fetch(release.upload_url.split('{')[0]+'?name='+encodeURIComponent(local.name),{method:'POST',headers:{...headers,'Content-Type':'application/octet-stream'},body:fs.readFileSync(path.join('dist',local.name))});
    if(!r.ok)throw Error('Upload HTTP '+r.status);
    complete=matches(await r.json(),local);
   }catch(e){console.log(local.name+': '+e.message+'; checking remote result before retry');}
   // An upload can succeed remotely even if its response times out or a retry reports 422.
   if(!complete){const current=await api('/releases/'+release.id);complete=matches(current.assets.find(a=>a.name===local.name),local);}
  }
  if(!complete)throw Error('Cannot verify '+local.name);
  console.log('Verified '+local.name);
 }
 const ready=await api('/releases/'+release.id);
 if(ready.assets.length!==assets.length||assets.some(a=>!matches(ready.assets.find(b=>b.name===a.name),a)))throw Error('Release verification failed');
 const published=await api('/releases/'+release.id,'PATCH',{tag_name:tag,target_commitish:process.env.GITHUB_SHA,draft:false,make_latest:'true'});
 if(published.draft||published.tag_name!==tag)throw Error('Publication verification failed');
 console.log(published.html_url);
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
