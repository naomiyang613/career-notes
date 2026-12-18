import fs from 'node:fs';
const report=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const categories=['performance','accessibility','best-practices','seo'];
let failed=false;
for(const key of categories){const score=report.categories[key]?.score;console.log(`${key}: ${Math.round((score??0)*100)}`);if(score===null||score<0.9)failed=true}
if(failed){for(const audit of Object.values(report.audits))if(audit.score!==null&&audit.score<0.9&&audit.details?.items?.length)console.log(JSON.stringify({id:audit.id,title:audit.title,score:audit.score,items:audit.details.items}).slice(0,12000));process.exitCode=1}
