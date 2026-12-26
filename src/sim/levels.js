export const WORLDS=[
{en:"Harbor Rigging",tr:"Liman Halatları",sky:0x95d4ea,water:0x3989b2,land:0x88a29e,trim:0xffc878,metal:0x3c6577,kind:"harbor"},
{en:"Copper Works",tr:"Bakır Tesis",sky:0xd2b28e,water:0x8c756b,land:0x9d8569,trim:0xf5b572,metal:0x82665c,kind:"forge"},
{en:"Ice Gorge",tr:"Buz Geçidi",sky:0xd7eaf2,water:0x73b1d6,land:0xb2d7dd,trim:0xccf1ff,metal:0x668ea9,kind:"ice"},
{en:"Jungle Canopy",tr:"Orman Tepeleri",sky:0xb2d4a8,water:0x4b9985,land:0x72a062,trim:0xbdec86,metal:0x47745d,kind:"jungle"},
{en:"Storm Bridge",tr:"Fırtına Köprüsü",sky:0x8599af,water:0x446682,land:0x7b8792,trim:0xffc680,metal:0x526b85,kind:"storm"},
{en:"Golden Cliffs",tr:"Altın Uçurum",sky:0xefc88e,water:0x6b9cb3,land:0xc49972,trim:0xffdd9a,metal:0x927858,kind:"cliff"}];
export const TOTAL=30;
const rnd=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
export function level(i){if(!Number.isInteger(i)||i<0||i>=TOTAL)throw RangeError("stage");let world=Math.floor(i/5),stage=i%5,theme=WORLDS[world],boss=stage===4,R=rnd(857+i*771),count=8+stage+Math.floor(world/2),anchors=[],hazards=[],tokens=[],x=0;
 for(let j=0;j<count;j++){let y=10.2+Math.sin(j*.72+i*.13)*.75+(R()-.5)*.6;if(j===0)y=10.6;anchors.push({id:j,x,y,r:4.8,checkpoint:j%3===0});if(j>0){tokens.push({id:j,x:x-.4,y:y-4.3});if(j%2===0||stage>=3)hazards.push({id:j,x:x-2.2,y:y-6.2-R()*.6,r:.55+world*.045,phase:R()*6});}x+=5.4+world*.22+stage*.13+(R()-.5)*.55}
 const last=anchors[anchors.length-1];return {i,world,stage,theme,boss,anchors,tokens,hazards,goal:count-1,endX:last.x+4.0,endY:2.7,limit:100+count*11,gravity:9.0+world*.35,reach:8.5+world*.12}
}
