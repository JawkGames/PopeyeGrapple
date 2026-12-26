import {openBrowser,wait} from "./browser.mjs";const b=await openBrowser(3),{page,errors}=b;
try{await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
for(const [n,i] of [0,6,12,18,24,25,29].entries()){
 await page.evaluate(i=>{window.__QA.freeze(false);window.__QA.start(i)},i);await wait(page,()=>window.__QA.run.time>.05);
 const result=await page.evaluate(n=>{const q=window.__QA,r=q.run;q.freeze(true);let goal=2+n%3;
 for(let j=0;j<9000&&r.status==="play";j++){let p=r.p,a=r.anchor;if(r.collected>=goal&&a&&p.x>a.x+.5&&p.x<a.x+2.9&&(!p.golden||r.collected>=goal+1))break;if(r.power&&r.p.golden<=0&&r.hazards.some(h=>!h.used&&Math.hypot(h.x-p.x,h.y-p.y)<1.6))r.boost();r.step(1/60,{x:1,thrust:true,brake:r.hazards.some(h=>!h.used&&Math.abs(h.x-p.x)<1.8&&p.y<h.y+1)})}q.captureFrame();return{status:r.status,c:r.collected,hearts:r.p.hearts,attached:r.attached};},n);
 if(result.status!=="play"||result.c<1||result.hearts<1||result.attached<0)throw Error(JSON.stringify(result));
 await wait(page,()=>{let r=window.__QA.run;return document.getElementById("score").textContent===r.score.toLocaleString("en-US")&&document.getElementById("paint-count").textContent==="◆ "+r.collected+"/"+r.level.goal});
 await page.evaluate(()=>window.__QA.captureFrame());await page.screenshot({timeout:90000,path:"store/gameplay-"+String(n+1).padStart(2,"0")+".jpg",type:"jpeg",quality:91});console.log(i,result);
}
if(errors.length)throw Error(errors.join("\n"));}finally{await b.close()}
