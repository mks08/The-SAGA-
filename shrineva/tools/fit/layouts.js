// Example fit-outs of one SHRINEVA upper floor. Feet; u = east from the west slab edge, v = south from the glass front (north).
// The shell (slab, columns, core, walls) is the architect's plan; the furniture is an example that shows scale.
const fs=require('fs');
const uses={};
const start=()=>{const it=[];const r=x=>Math.round(x*100)/100;const p=(...a)=>it.push(a.map(x=>typeof x==='number'?r(x):x));
 const o={it,seats:0,desks:0,
  box:(u0,v0,u1,v1,h,m,y=0)=>p('b',u0,v0,u1,v1,h,m,y),
  chair:(u,v,m='teal',d=1,side=0)=>{o.seats++;p('c',u,v,m,side?0:d,side)},          // back towards +v (d=1) or -v (d=-1); side: +1 east, -1 west
  bench:(u,v,n,m,d=1)=>{o.seats+=n;p('w',u,v,n,m,d)},                                  // beam seating, n seats running east
  desk:(u0,v0,u1,v1,m='white')=>p('d',u0,v0,u1,v1,m),
  glass:(u0,v0,u1,v1)=>p('g',u0,v0,u1,v1), wall:(u0,v0,u1,v1)=>p('s',u0,v0,u1,v1),
  plant:(u,v,s=1)=>p('p',u,v,s), lamp:(u,v,m='bronze')=>p('l',u,v,m), rug:(u0,v0,u1,v1,m)=>p('r',u0,v0,u1,v1,m), screen:(u0,v0,u1,v1,y,h)=>p('x',u0,v0,u1,v1,y,h)};
 o.table=(u0,v0,u1,v1,m='wood',c='dark')=>{o.desk(u0,v0,u1,v1,m);for(let u=u0+1.4;u<u1-.6;u+=2.5){o.chair(u,v0-1.1,c,-1);o.chair(u,v1+1.1,c,1)}};
 o.exec=(u0,v0,m='wood')=>{o.desk(u0,v0,u0+5.4,v0+2.5,m);o.chair(u0+2.7,v0-1.5,'dark',-1);o.chair(u0+1.4,v0+3.9,'teal',1);o.chair(u0+4,v0+3.9,'teal',1)};
 o.work=(u,v,n)=>{for(let i=0;i<n;i++){const x=u+i*4.4;o.desk(x,v,x+4.2,v+2.4);o.desk(x,v+2.5,x+4.2,v+4.9);o.screen(x+1.2,v+2.0,x+3,v+2.12,2.75,1.1);o.screen(x+1.2,v+2.78,x+3,v+2.9,2.75,1.1);o.chair(x+2.1,v-1.2,'brick',-1);o.chair(x+2.1,v+6.1,'brick',1);o.desks+=2}};
 o.room=(us,v0,rows)=>{for(let k=0;k<rows;k++)for(const u of us){o.desk(u-1.05,v0+k*3.2,u+1.05,v0+k*3.2+1.3,'wood');o.chair(u,v0+k*3.2+2.2,'teal',1)}};
 return o};
const add=(id,f)=>{const o=start();const x=f(o)||{};uses[id]={items:o.it,seats:x.seats??o.seats,desks:o.desks}};
add('shell',()=>{});
add('bank',o=>{
 o.glass(.4,33.2,9,33.4);o.glass(14,33.2,23.7,33.4);o.glass(28.6,5.2,28.8,33.4);o.glass(28.8,14.6,40,14.8);o.wall(28.8,24,40,24.35);o.wall(28.5,24,28.85,33.6);
 for(let i=0;i<4;i++){const v=6.4+i*5.2;o.box(5.6,v,7.6,v+4.6,3.5,'wood');o.box(5.5,v-.05,7.7,v+4.65,.14,'white',3.5);o.box(6.4,v+.3,6.46,v+4.3,1.7,'pane',3.64);o.chair(4,v+2.3,'dark',0,-1);o.screen(5.75,v+1.4,5.87,v+3,3.7,1.1)}
 o.box(5.4,5.6,7.9,27.4,.22,'bronze',8.4);o.box(.45,7,.7,26,5,'wood',2.4);
 o.exec(32,8.6);o.exec(32,17.6);o.bench(15.4,12.4,4,'brick',1);o.bench(15.4,16.8,4,'brick',1);o.bench(15.4,21.2,4,'brick',1);
 o.rug(13.4,9.8,24.6,24.4,'sand');o.box(30.4,25.4,39.6,27.2,5.8,'steel');o.box(30.4,31.6,39.6,33.4,5.8,'steel');o.plant(26.6,8);o.plant(26.6,31);o.plant(11.6,8,.9);
 for(const u of[11,14.5])o.lamp(u,29.6)});
add('lab',o=>{
 o.glass(28.6,5.2,28.8,33.4);o.glass(28.8,19.2,40,19.4);for(const v of[7.4,21.9]){o.exec(31.2,v+1.4);o.box(36.9,v+4.8,39.6,v+10.6,2.3,'white');o.box(36.9,v+4.8,39.6,v+6.2,.35,'teal',2.3)}
 o.box(6,27.6,17,29.6,3.4,'wood');o.box(5.8,27.4,17.2,29.8,.16,'white',3.4);o.screen(9,28.9,10.8,29.02,3.6,1.1);o.screen(13,28.9,14.8,29.02,3.6,1.1);o.chair(10,31.4,'dark',1);o.chair(14,31.4,'dark',1);
 for(const v of[9.4,13,17.4,21])o.bench(8,v,4,'brick',1);o.rug(6.2,7.4,17.6,23.6,'sand');o.plant(3.6,8);o.plant(25.8,8);o.plant(25.8,30.6,.9);
 o.glass(8.7,35,8.9,60.6);for(let i=0;i<4;i++){const v=35+i*6.4;o.glass(.4,v,8.7,v+.2);o.box(1,v+1.2,3,v+4.8,2.5,'white');o.chair(5.4,v+3,'teal',1)}o.glass(.4,60.6,8.9,60.8);
 o.glass(19.7,61.6,19.9,93.8);o.glass(.4,61.6,14,61.8);for(const v of[66,72.5,79]){o.box(4,v,16,v+2.4,3,'white');o.box(3.9,v-.1,16.1,v+2.5,.14,'stone',3);o.box(5,v+.4,7.5,v+2,1.7,'steel',3.14);o.box(10,v+.4,12,v+2,1.3,'dark',3.14);o.box(13.2,v+.6,14.4,v+1.8,.9,'teal',3.14);o.chair(9,v+3.9,'dark',1)}o.box(.6,64,2.6,92,3,'steel');o.box(.5,63.9,2.7,92.1,.14,'white',3);
 o.wall(24.6,61.3,25.1,89.3);o.wall(25.1,75.4,40,75.9);o.wall(25.1,88.8,40,89.3);o.box(30,66,37,69,2.6,'white');o.box(30.2,66.2,36.8,68.8,.3,'teal',2.6);o.box(33,64.6,34,65.4,8,'steel');o.box(32,65,35,68,.7,'steel',7);o.box(29,80,36,83,2.4,'white');o.box(29.1,80.1,35.9,82.9,.35,'teal',2.4);o.box(37,79.6,38.6,81.6,4,'steel');
 for(const u of[8,11.5,15])o.lamp(u,28.6);return{seats:16}});
add('coach',o=>{
 o.glass(20.05,5.2,20.25,33.4);o.glass(.4,33.2,14,33.4);o.glass(17.5,33.2,20.3,33.4);o.room([3.6,5.9,8.2,12.6,14.9,17.2],12,6);o.room([23.4,25.7,28,32.6,34.9,37.2],12,6);
 o.screen(5,6.1,15.4,6.25,3.2,4.4);o.screen(25,6.1,35.4,6.25,3.2,4.4);o.glass(20.05,61.6,20.25,93.8);o.glass(24.4,61.6,24.6,89.2);o.glass(24.6,89.2,40,89.4);o.glass(.4,61.6,16,61.8);
 o.room([3.6,5.9,8.2,12.6,14.9,17.2],68,7);o.room([26.8,29.1,34.2,36.5],68,6);o.screen(5,62.9,15.4,63.05,3.2,4.4);o.screen(28,62.6,38,62.75,3.2,4.4);const k=o.seats;
 o.box(5,46,14,48,3.4,'wood');o.box(4.9,45.9,14.1,48.1,.15,'white',3.4);o.chair(8,49.8,'dark',1);o.chair(11,49.8,'dark',1);o.bench(6,38.2,4,'brick',1);o.bench(6,41.8,4,'brick',1);o.rug(3.8,36,17,43.4,'sand');o.box(.6,51,2.2,60,6.8,'wood');o.table(6,54.5,14,57.5);o.plant(20.6,36.6);o.plant(3,36,.9);for(const u of[7,9.5,12])o.lamp(u,47);return{seats:k}});
add('office',o=>{
 o.work(5,9.5,4);o.work(5,21,4);o.glass(28.6,5.2,28.8,33.4);o.table(31,14,38.4,18);o.glass(28.8,24,40,24.2);o.exec(31.6,27);o.screen(39.6,11,39.75,19.5,3.2,4);
 o.work(5,67,3);o.work(5,78.5,3);o.glass(24.6,61.3,24.8,89.2);o.glass(24.8,75,40,75.2);o.glass(24.8,89.2,40,89.4);o.table(28.5,66,37.5,70);o.exec(30,81);
 o.box(6,44,15,46,3.5,'wood');o.box(5.9,43.9,15.1,46.1,.15,'white',3.5);o.chair(10.4,47.8,'dark',1);o.p=0;o.box(3.6,53,12,56,1.45,'sofa');o.box(3.6,55.3,12,56.2,2.9,'sofa');o.box(5,49.7,10,51.5,1.2,'wood');o.rug(2.6,48.6,14.5,57,'sand');
 o.plant(20.6,36.6);o.plant(3,37.5);o.plant(26.4,8,.9);o.plant(22,90,.9);for(const u of[7.5,10.5,13.5])o.lamp(u,45)});
add('showroom',o=>{
 const rail=(u,v,m)=>{o.box(u,v,u+6,v+1.7,.12,'bronze',4.6);o.box(u,v+.75,u+.1,v+.95,4.6,'bronze');o.box(u+5.9,v+.75,u+6,v+.95,4.6,'bronze');for(let i=0;i<13;i++)o.box(u+.35+i*.42,v+.1,u+.5+i*.42,v+1.6,2.9,m[i%m.length],1.7)};
 for(const v of[11,17,23,29]){rail(5,v,['teal','white','sand','sofa']);rail(14.4,v,['brick','sand','white','dark'])}
 for(const v of[10.5,18,25.5]){o.box(29.5,v,35.5,v+3,2.7,'wood');o.box(29.4,v-.1,35.6,v+3.1,.14,'white',2.7);for(let i=0;i<4;i++)o.box(30.1+i*1.35,v+.7,31.1+i*1.35,v+2.2,.55,['sand','teal','brick','white'][i],2.84)}
 for(const[u,v]of[[4.6,2.7],[13,2.7],[27.4,2.7],[35.8,2.7]]){o.box(u-1.6,v-1,u+1.6,v+1,.6,'stone');o.box(u-.45,v-.3,u+.45,v+.3,4.6,'sand',.6)}
 for(let i=0;i<5;i++){o.box(.45,36+i*4.8,2,40+i*4.8,7,'wood');for(let s=0;s<4;s++)o.box(.9,36.4+i*4.8,2.02,39.6+i*4.8,1.2,['sand','teal','white','brick'][(i+s)%4],.7+s*1.6)}
 o.box(8,44,17,46.2,3.5,'wood');o.box(7.9,43.9,17.1,46.3,.15,'white',3.5);o.screen(11.6,45.3,13.4,45.42,3.7,1.1);o.box(6.5,52,12.5,55,1.4,'sofa');o.box(6.5,54.4,12.5,55.2,2.8,'sofa');o.rug(4,49,18,57.4,'sand');
 for(const v of[64,70,76,82]){rail(5,v,['sofa','sand','white','teal']);rail(27,v,['white','brick','sand','dark'])}
 for(let i=0;i<4;i++)o.wall(14.6+i*0,64+i*5.6,14.9,69.6+i*5.6);for(let i=0;i<5;i++)o.wall(14.9,63.9+i*5.6,20,64.2+i*5.6);
 o.plant(24.6,8);o.plant(20.6,36.6);o.plant(37.6,31.4);for(const u of[9.5,12.5,15.5])o.lamp(u,45)});
add('cafe',o=>{
 const t4=(u,v,c)=>{o.desk(u-1.5,v-1.5,u+1.5,v+1.5,'wood');o.chair(u,v-2.4,c,-1);o.chair(u,v+2.4,c,1);o.chair(u-2.4,v,c,0,-1);o.chair(u+2.4,v,c,0,1)};
 for(const v of[9,17.5,26])for(const u of[6.4,15,28,35.6])t4(u,v,(u+v)%2?'teal':'brick');
 for(let v=36.5;v<60;v+=5.2){o.box(.5,v-2.4,2.3,v+2.4,1.5,'sofa');o.box(.45,v-2.4,.95,v+2.4,3.2,'sofa');o.desk(2.9,v-1.2,5.3,v+1.2,'wood');o.chair(6.5,v-.0,'dark',0,1)}
 o.table(11,42,19,45.2,'wood','brick');o.table(11,51,19,54.2,'wood','brick');
 o.box(5,66,18,68.4,3.5,'teal');o.box(4.8,65.8,18.2,68.6,.18,'stone',3.5);o.box(6,66.5,10,67.9,1.4,'pane',3.7);o.box(12,66.6,13.8,67.9,1.4,'steel',3.7);o.box(4,72,18,73.4,6.5,'wood');
 o.wall(.4,75,24.5,75.4);o.wall(24.2,75,24.6,94);for(const v of[79,85])o.box(4,v,19,v+2.6,3,'steel');o.box(1,78,3,92,3,'steel');
 for(const v of[66,72.5,79,85.5])t4(32,v,'teal');o.plant(24.4,8);o.plant(11,9,.9);o.plant(20.6,36.6);o.plant(37.6,31);o.plant(27,91,.9);
 for(const u of[7,9.5,12,14.5,17])o.lamp(u,67);for(const v of[43.6,52.6])for(const u of[13,17])o.lamp(u,v);for(const v of[9,17.5,26])for(const u of[6.4,15,28,35.6])o.lamp(u,v);return{seats:o.seats}});
fs.writeFileSync(__dirname+'/fitouts.json',JSON.stringify(uses));
for(const k in uses)console.log(k,uses[k].items.length,'seats',uses[k].seats,'desks',uses[k].desks);
