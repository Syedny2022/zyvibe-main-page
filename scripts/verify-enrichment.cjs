const fs=require('node:fs');
const assert=require('node:assert/strict');
const rows=require('../content/verified-priority.json');
assert.equal(rows.length,10);
for(const r of rows){
 const html=fs.readFileSync(`.next/server/app/use-cases/${r.slug}.html`,'utf8');
 for(const term of ['Documentation checked','Last verified:','2026-12-10','Best for:','Not for:','Copy badge HTML'])assert.ok(html.includes(term),`${r.slug}: ${term}`);
 assert.ok(html.includes(r.source)); assert.ok(html.includes(`https://zyvibe.com/use-cases/${r.slug}`));
}
const hub=fs.readFileSync('.next/server/app/compare-harnesses.html','utf8');
const schemas=[...hub.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m=>{const s=JSON.parse(m[1]);return s['@graph']||[s];});
assert.equal(schemas.find(s=>s['@type']==='ItemList').itemListElement.length,10);
assert.equal(schemas.find(s=>s['@type']==='FAQPage').mainEntity.length,3);
console.log('PASS: 10 enriched workflows, canonical badges, 10-item matrix and FAQ schema.');
