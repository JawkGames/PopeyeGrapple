import {level} from "./levels.js";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class Run{
 constructor(index,{hearts=3}={}){this.index=index;this.level=level(index);const a=this.level.anchors[0];this.p={x:a.x-1.2,y:a.y-Math.sqrt(a.r*a.r-1.44),vx:0,vy:0,hearts,maxHearts:hearts,inv:0,golden:0,hurt:0,state:"climb",tilt:0};this.attached=0;this.rope=a.r;this.targetRope=a.r;this.maxAnchor=0;this.checkpoint=0;this.collected=0;this.tokens=this.level.tokens.map(q=>({...q,got:false}));this.hazards=this.level.hazards.map(q=>({...q,used:false}));this.time=0;this.remaining=this.level.limit;this.power=2;this.score=0;this.coins=0;this.damage=0;this.continues=0;this.status="play";this.events=[];this.gripped=false;this.started=false;this.cooldown=0;this.landed=false;}
 get progress(){return this.collected/this.level.goal}
 get anchor(){return this.attached>=0?this.level.anchors[this.attached]:null}
 get nextAnchor(){return this.level.anchors[Math.min(this.level.anchors.length-1,(this.attached>=0?this.attached:this.maxAnchor)+1)]}
 emit(name,meta={}){this.events.push({name,...meta})}
 attach(i){let a=this.level.anchors[i],p=this.p;if(!a)return false;let d=Math.hypot(p.x-a.x,p.y-a.y);if(d>this.level.reach||p.y>a.y+.3||p.y<1.0)return false;this.attached=i;this.rope=clamp(d,2.8,7.9);this.targetRope=a.r;this.cooldown=.23;p.state="climb";if(i>this.maxAnchor){this.maxAnchor=i;this.collected=i;this.score+=140;this.coins+=4;if(a.checkpoint)this.checkpoint=i;if(i%4===0)this.power=Math.min(3,this.power+1);this.emit("attach")}return true}
 release(){if(this.attached<0)return;this.attached=-1;this.cooldown=.19;this.p.state="jump";this.emit("release")}
 boost(){if(this.status!=="play"||!this.power||this.p.golden>0)return false;this.power--;this.p.golden=5.5;this.p.vx+=Math.sign(this.p.vx||1)*1.8;this.p.vy+=1.4;this.emit("power");return true}
 respawn(){let a=this.level.anchors[this.checkpoint];Object.assign(this.p,{x:a.x-1.1,y:a.y-Math.sqrt(a.r*a.r-1.21),vx:0,vy:0,inv:1.7,hurt:.25,golden:0,state:"climb"});this.attached=this.checkpoint;this.rope=a.r;this.targetRope=a.r;this.cooldown=.35;this.gripped=false;this.started=false;this.landed=false}
 harm(reason){if(this.status!=="play"||this.p.inv>0||this.p.golden>0)return false;this.p.hearts--;this.damage++;this.emit(reason);if(this.p.hearts<=0){this.status="lost";this.emit("lost")}else this.respawn();return true}
 step(dt,input={}){this.events=[];if(this.status!=="play")return;dt=clamp(dt,0,.05);let p=this.p,l=this.level;this.time+=dt;const x=clamp(input.x||0,-1,1),grip=!!input.thrust,reel=!!input.brake;this.cooldown=Math.max(0,this.cooldown-dt);p.inv=Math.max(0,p.inv-dt);p.golden=Math.max(0,p.golden-dt);p.hurt=Math.max(0,p.hurt-dt);
 if(!this.started&&(x||grip||reel))this.started=true;if(!this.started)return;
 this.remaining=Math.max(0,this.remaining-dt);if(!this.remaining){p.hearts=0;this.status="lost";this.emit("timeout");return}
 if(this.gripped&&!grip)this.release();this.gripped=grip;
 let a=this.anchor;if(grip&&this.cooldown<=0){const next=this.nextAnchor;if(next&&next.id>this.attached&&p.x>next.x-4.7&&Math.hypot(p.x-next.x,p.y-next.y)<l.reach)this.attach(next.id);else if(!a){let candidate=l.anchors.filter(q=>q.id>=this.checkpoint&&q.x>=p.x-3&&Math.hypot(p.x-q.x,p.y-q.y)<l.reach).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];if(candidate)this.attach(candidate.id)}}a=this.anchor;
 const oldY=p.y;let ax=x*(a?11.2:5.6)-p.vx*(a?.15:.19);if(p.golden)ax+=x*2.4;p.vx=clamp(p.vx+ax*dt,-12.2,12.2);p.vy=clamp(p.vy-l.gravity*dt,-15,12);p.x+=p.vx*dt;p.y+=p.vy*dt;
 if(a){let desired=reel?2.9:a.r;this.targetRope=desired;this.rope+=(desired-this.rope)*Math.min(1,dt*(reel?2.4:1.45));let dx=p.x-a.x,dy=p.y-a.y,d=Math.hypot(dx,dy)||1,nx=dx/d,ny=dy/d;let oldx=p.x,oldy=p.y;p.x=a.x+nx*this.rope;p.y=a.y+ny*this.rope;let vr=p.vx*nx+p.vy*ny;p.vx-=nx*vr;p.vy-=ny*vr;if(d<this.rope-.3){p.vx+=(p.x-oldx)*dt;p.vy+=(p.y-oldy)*dt}p.tilt=Math.atan2(nx,-ny)*.65;p.state="climb";}else{p.tilt=clamp(-p.vx*.045,-.6,.6);p.state="jump"}
 for(const t of this.tokens)if(!t.got&&Math.hypot(p.x-t.x,p.y-t.y)<(p.golden?1.7:1.2)){t.got=true;this.score+=70;this.coins+=2;this.emit("token")}
 for(const h of this.hazards){if(h.used)continue;let hy=h.y+Math.sin(this.time*1.7+h.phase)*.65;if(Math.hypot(p.x-h.x,p.y-hy)<h.r+.45){h.used=true;if(p.golden){this.score+=35;this.emit("clear")}else this.harm("hit");break}}
 if(this.collected>=l.goal&&p.x>=l.endX-3.0&&p.x<=l.endX+9.2&&p.y<l.endY+1.0&&(p.vy<1||!a)){p.y=l.endY+.7;p.vx=0;p.vy=0;this.attached=-1;this.status="won";this.score+=Math.floor(this.remaining)*6+p.hearts*250;this.coins+=18;this.emit("win");return}
 if(p.y<.55||p.x<-6||p.x>l.endX+12){if(p.golden){p.golden=0;this.respawn()}else if(!this.harm("fall")&&p.inv>0)this.respawn();}
 }
 continueRun(){if(this.status!=="lost"||this.continues>=2)return false;this.continues++;this.status="play";this.p.hearts=this.p.maxHearts;this.remaining=Math.max(60,this.remaining+60);this.power=Math.max(1,this.power);this.respawn();return true}
 stars(){return this.continues?1:this.damage===0&&this.remaining>this.level.limit*.35?3:2}
}
