const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
for(const [h,o] of [['s_loc','loc'],['s_typ','SHRINEVA_Floors_1_to_3_Plan_A3'],['s_gr','SHRINEVA_Ground_Level_Plan_A3']]){const p=await b.newPage({viewport:{width:1123,height:1587},deviceScaleFactor:2});
await p.goto('file:///home/claude/v2/'+h+'.html');await p.waitForTimeout(700);
await p.pdf({path:o+'.pdf',width:'297mm',height:'420mm',printBackground:true});await p.screenshot({path:h+'.png'});
const e=await p.$('.p svg');}
await b.close()})()
