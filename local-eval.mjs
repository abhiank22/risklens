// Real inference only: node local-eval.mjs --quick (6 cases) or --full (60 cases).
import {status,draftLocal} from './local-model.mjs';
import {challengeV4} from './web/challenge-v4.mjs';
import {retrieve} from './web/hybrid.mjs';
import {documents} from './web/records.mjs';
import {writeFile} from 'node:fs/promises';
import os from 'node:os';
const mode=process.argv[2]??'--quick';
if(!['--quick','--full'].includes(mode)){console.error('Usage: node local-eval.mjs --quick | --full');process.exit(1)}
const availability=await status();
if(!availability.available){console.error(availability.reason);process.exit(1)}
const selected=mode==='--full'?challengeV4:[challengeV4[40],challengeV4[0],challengeV4[24],challengeV4[46],challengeV4[12],challengeV4[53]];
const rows=[];const date=new Date().toISOString(),file='risklens-generation-'+date.replace(/[:.]/g,'-')+'.json';
const report={schemaVersion:1,appVersion:4,date,mode,planned:selected.length,completed:false,environment:{platform:os.platform(),arch:os.arch(),osRelease:os.release(),memoryGiB:Math.round(os.totalmem()/1073741824),node:process.version},model:availability.model,digest:availability.digest,rows};
for(const [question,expected] of selected){
 const search=retrieve(question);
 let row;
 try{row={question,expected,...await draftLocal(question,'all')}}catch(e){row={question,expected,status:'runtime-error',error:e.message}}
 row.retrieval={sourceIds:search.hits.map(h=>h.id),ms:search.ms};
 if(row.claims)row.claims=row.claims.map(c=>({...c,sourceUrl:documents.find(d=>d.id===c.id)?.url,review:'unreviewed',reviewNotes:''}));
 row.reviewerOutcome='unreviewed';row.criticalScope='unreviewed';
 rows.push(row);await writeFile(file,JSON.stringify(report,null,2));
 console.log(rows.length+'/'+selected.length,row.status,question);
}
report.completed=true;
await writeFile(file,JSON.stringify(report,null,2));
console.log('Saved '+file+' — share this file for evidence and claim review. No accuracy claims until reviewed.');
