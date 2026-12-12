'use strict';
// Offline readiness probe. Does not install packages, deploy, or contact Firebase.
const fs=require('node:fs');
const cp=require('node:child_process');
function probe(){
 const command=(name,args)=>{try{const p=cp.spawnSync(name,args,{encoding:'utf8',timeout:5000});return p.status===0?{available:true,version:(p.stdout||p.stderr).trim().split('\n')[0]}:{available:false};}catch{return {available:false};}};
 const java=command('java',['-version']);const firebase=command('firebase',['--version']);
 const admin=(()=>{try{return require.resolve('firebase-admin')}catch{return null}})();
 const config=fs.existsSync('firebase.json');
 return {java,firebaseCli:firebase,firebaseAdminInstalled:!!admin,firebaseConfigPresent:config,officialEmulatorTested:false,readyToRun:java.available&&firebase.available&&config};
}
if(require.main===module)process.stdout.write(JSON.stringify(probe(),null,2)+'\n');
module.exports={probe};
