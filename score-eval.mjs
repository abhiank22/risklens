// Usage: node score-eval.mjs reviewed-report.json
import {readFile} from 'node:fs/promises';
const sum=(x,fn)=>x.reduce((n,r)=>n+Number(fn(r)),0);
const metric=(n,d)=>({numerator:n,denominator:d,percent:d?Math.round(n/d*1000)/10:null});
const p95=(values)=>values.length?values.toSorted((a,b)=>a-b)[Math.ceil(.95*values.length)-1]:null;
export function score(report){
 if(report.schemaVersion!==1||!Array.isArray(report.rows)||!Number.isInteger(report.planned))throw Error('Use a v4 local-eval report.');
 const rows=report.rows,yes=rows.filter(r=>Array.isArray(r.expected)),no=rows.filter(r=>r.expected===null),generated=rows.filter(r=>r.status==='generated');
 const outcomes=Object.fromEntries(['retrieval-refusal','model-abstained','model-rejected','generated','runtime-error'].map(s=>[s,sum(rows,r=>r.status===s)]));
 const claims=generated.flatMap(r=>r.claims??[]);
 const reviewDone=claims.length>0&&claims.every(c=>['supported','unsupported','uncertain'].includes(c.review));
 const criticalDone=generated.length>0&&generated.every(r=>['none','critical'].includes(r.criticalScope));
 const decisionDone=generated.length>0&&generated.every(r=>['adequate','inadequate','uncertain'].includes(r.reviewerOutcome));
 const inferenceRows=rows.filter(r=>['generated','model-abstained','model-rejected'].includes(r.status)&&Number.isFinite(r.inference));
 const supported=sum(claims,c=>c.review==='supported');const uncertain=sum(claims,c=>c.review==='uncertain');
 return {appVersion:report.appVersion,mode:report.mode,completed:report.completed===true&&rows.length===report.planned,reportRows:rows.length,planned:report.planned,model:report.model,digest:report.digest,environment:report.environment,
 outcomes,top3Recall:metric(sum(yes,r=>r.retrieval.sourceIds.some(i=>r.expected.includes(i))),yes.length),retrievalRefusals:metric(sum(no,r=>r.status==='retrieval-refusal'),no.length),
 unsupportedQuestionsWithDraft:metric(sum(no,r=>r.status==='generated'),no.length),answerableDraftCoverage:metric(sum(yes,r=>r.status==='generated'),yes.length),
 inferenceMeasured:inferenceRows.length,decodeP95Ms:p95(inferenceRows.map(r=>r.inference)),endToEndDraftP95Ms:p95(inferenceRows.map(r=>r.total).filter(Number.isFinite)),
 claimReviewComplete:reviewDone,criticalScopeReviewComplete:criticalDone,adequacyReviewComplete:decisionDone,claims:claims.length,unreviewedClaims:sum(claims,c=>c.review==='unreviewed'),
 acceptedClaimSupport:reviewDone?metric(supported,claims.length):null,acceptedClaimUnsupported:reviewDone?metric(sum(claims,c=>c.review==='unsupported'),claims.length):null,acceptedClaimUncertain:reviewDone?metric(uncertain,claims.length):null,
 fullySupportedDrafts:reviewDone?metric(sum(generated,r=>r.claims?.length&&r.claims.every(c=>c.review==='supported')),generated.length):null,
 adequateDrafts:decisionDone?metric(sum(generated,r=>r.reviewerOutcome==='adequate'),generated.length):null,criticalScopeReversals:criticalDone?sum(generated,r=>r.criticalScope==='critical'):null,
 caution:'Claim metrics cover accepted drafts only. Report refusals, rejections, runtime errors, coverage and uncertain labels alongside them. Decode duration excludes prompt evaluation and model loading. End-to-end includes model check, preparation and calls. Quick run is a smoke test, not a release benchmark.'};
}
if(process.argv[1]?.endsWith('score-eval.mjs')){
 if(!process.argv[2]){console.error('Usage: node score-eval.mjs reviewed-report.json');process.exit(1)}
 console.log(JSON.stringify(score(JSON.parse(await readFile(process.argv[2],'utf8'))),null,2));
}
