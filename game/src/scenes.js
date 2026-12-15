// Three original hand-drawn vector scenes. Each draw(ctx, alt) paints a 560x460 picture;
// alt=true applies that scene's seven differences. Difference centres are in picture space.
export const PW = 560, PH = 460;
const TAU = Math.PI * 2;
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
function ell(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function poly(c,pts,col){c.fillStyle=col;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(const p of pts.slice(1))c.lineTo(p[0],p[1]);c.closePath();c.fill();}
function line(c,x1,y1,x2,y2,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function grad(c,x,y,w,h,stops){const g=c.createLinearGradient(x,y,x,y+h);for(const[s,col]of stops)g.addColorStop(s,col);c.fillStyle=g;c.fillRect(x,y,w,h);}
function cloud(c,x,y,s,col='#ffffff'){c.fillStyle=col;for(const[dx,dy,r]of[[0,0,26],[28,4,20],[-28,6,18],[8,-12,20]]){c.beginPath();c.arc(x+dx*s,y+dy*s,r*s,0,TAU);c.fill();}rr(c,x-42*s,y-2*s,86*s,20*s,10*s);c.fill();}
function txt(c,s,x,y,size,col,align='center',weight=800){c.fillStyle=col;c.font=`${weight} ${size}px system-ui,sans-serif`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);}

/* ---------------- HARBOR ---------------- */
function harbor(c,alt){
  grad(c,0,0,PW,300,[[0,'#7ec8e3'],[.6,'#bfe7f2'],[1,'#fdeecb']]);
  // sun (diff 1: colour)
  circ(c,478,64,44,alt?'#ff8fab':'#ffd23f');circ(c,478,64,34,alt?'#ffb3c6':'#ffe27a');
  cloud(c,110,62,1);cloud(c,300,44,.75);
  // gulls (diff 2: one missing on right)
  const gull=(x,y,s)=>{c.strokeStyle='#33566b';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(x-10*s,y,10*s,Math.PI*1.15,Math.PI*1.85);c.stroke();c.beginPath();c.arc(x+10*s,y,10*s,Math.PI*1.15,Math.PI*1.85);c.stroke();};
  gull(190,96,1);gull(240,122,.8);if(!alt)gull(140,132,.9);
  // distant hills + houses
  poly(c,[[0,262],[90,196],[190,262]],'#7fb069');poly(c,[[130,262],[250,182],[370,262]],'#588157');
  const house=(x,y,col,roof,lit)=>{c.fillStyle=col;c.fillRect(x,y,54,46);poly(c,[[x-6,y],[x+27,y-26],[x+60,y]],roof);c.fillStyle=lit?'#ffe27a':'#274156';c.fillRect(x+8,y+14,13,15);c.fillRect(x+33,y+14,13,15);c.fillStyle='#5b3a29';c.fillRect(x+22,y+28,12,18);};
  house(36,216,'#fff3d6','#c75146',true);
  house(112,224,'#f6d8b1','#8a5a44',alt); // diff 3: windows light up
  house(196,212,'#e8f1f2','#3d6e8f',true);
  // lighthouse (diff 4: stripe colour)
  poly(c,[[452,262],[462,128],[492,128],[502,262]],'#f8f9fa');
  c.save();c.beginPath();c.moveTo(452,262);c.lineTo(462,128);c.lineTo(492,128);c.lineTo(502,262);c.closePath();c.clip();
  c.fillStyle=alt?'#4361ee':'#e63946';c.fillRect(448,156,60,26);c.fillRect(448,212,60,26);c.restore();
  c.fillStyle='#274156';c.fillRect(460,104,34,26);circ(c,477,117,8,'#ffe27a');
  poly(c,[[454,104],[477,82],[500,104]],'#274156');
  c.fillStyle='#5b3a29';c.fillRect(470,232,14,30);
  // flag on lighthouse (diff 5: colour)
  line(c,477,82,477,58,'#274156',3);poly(c,[[477,58],[503,64],[477,72]],alt?'#2a9d8f':'#f4a261');
  // sea
  grad(c,0,262,PW,198,[[0,'#2a9d8f'],[1,'#14666b']]);
  c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=3;c.lineCap='round';
  for(let i=0;i<26;i++){const x=18+((i*83)%520),y=282+((i*47)%158);c.beginPath();c.arc(x,y,13,Math.PI*1.08,Math.PI*1.55);c.stroke();}
  ell(c,477,292,64,10,'rgba(255,226,122,.35)');
  // big sailboat (diff 6: sail stripe)
  line(c,150,196,150,330,'#5b3a29',5);
  poly(c,[[156,206],[156,316],[228,316]],'#ffffff');
  if(!alt)poly(c,[[156,252],[156,278],[196,278]],'#e63946');
  poly(c,[[144,222],[144,316],[92,316]],'#fdeecb');
  poly(c,[[72,330],[248,330],[222,362],[98,362]],'#8a5a44');
  c.fillStyle='#c75146';c.fillRect(84,330,152,10);
  circ(c,126,348,7,'#f8f9fa');circ(c,160,348,7,'#f8f9fa');circ(c,194,348,7,'#f8f9fa');
  // small boat
  poly(c,[[318,352],[412,352],[394,376],[334,376]],'#3d6e8f');line(c,364,300,364,352,'#5b3a29',4);
  poly(c,[[368,306],[368,348],[402,348]],'#ffd23f');
  // buoy (diff 7: colour)
  poly(c,[[492,392],[516,392],[508,368],[500,368]],alt?'#8338ec':'#e63946');c.fillStyle='#fff';c.fillRect(496,380,16,6);
  circ(c,504,362,6,'#ffd23f');
  // dock + crates
  c.fillStyle='#7a4b2a';c.fillRect(0,404,210,14);
  for(let x=8;x<210;x+=34)c.fillRect(x,418,10,34);
  c.fillStyle='#b07d4f';c.fillRect(22,368,36,36);c.strokeStyle='#7a4b2a';c.lineWidth=3;c.strokeRect(22,368,36,36);
  line(c,22,368,58,404,'#7a4b2a',3);line(c,58,368,22,404,'#7a4b2a',3);
  c.fillStyle='#c98f57';c.fillRect(62,380,30,24);c.strokeRect(62,380,30,24);
  circ(c,120,392,13,'#e63946');circ(c,120,392,7,'#fff'); // life ring
  txt(c,'EMBER HARBOR',452,432,15,'rgba(255,255,255,.85)');
}

/* ---------------- KITCHEN ---------------- */
function kitchen(c,alt){
  grad(c,0,0,PW,460,[[0,'#f7e8cf'],[1,'#eed9b7']]);
  c.fillStyle='#d9a05b';c.fillRect(0,372,PW,88);
  c.strokeStyle='rgba(122,75,42,.35)';c.lineWidth=2;
  for(let x=0;x<PW;x+=70){c.beginPath();c.moveTo(x,372);c.lineTo(x-26,460);c.stroke();}
  // rug
  ell(c,280,424,168,30,'#c75146');ell(c,280,424,128,21,'#e9c46a');ell(c,280,424,84,13,'#2a9d8f');
  // window + curtains (diff 1: curtain colour)
  rr(c,196,36,168,158,10);c.fillStyle='#a8dadc';c.fill();c.strokeStyle='#8a5a44';c.lineWidth=8;c.stroke();
  circ(c,322,78,20,'#ffd23f');cloud(c,248,84,.55);
  poly(c,[[196,168],[262,116],[330,168],[364,140],[364,194],[196,194]],'#7fb069');
  line(c,280,36,280,194,'#8a5a44',6);line(c,196,115,364,115,'#8a5a44',6);
  const cur=alt?'#4361ee':'#e63946';
  poly(c,[[188,28],[232,28],[222,150],[196,178],[188,120]],cur);
  poly(c,[[372,28],[328,28],[338,150],[364,178],[372,120]],cur);
  c.fillStyle='#5b3a29';c.fillRect(182,20,196,8);
  // plant on sill (diff 2: flower colour)
  poly(c,[[258,196],[302,196],[294,224],[266,224]],'#c75146');
  line(c,280,196,280,168,'#2d6a4f',4);line(c,280,182,262,166,'#2d6a4f',3);line(c,280,182,298,166,'#2d6a4f',3);
  circ(c,280,160,11,alt?'#8338ec':'#ff8fab');circ(c,280,160,5,'#ffd23f');
  ell(c,258,164,10,6,'#40916c');ell(c,302,164,10,6,'#40916c');
  // clock (diff 3: time)
  circ(c,478,84,40,'#fff');c.strokeStyle='#274156';c.lineWidth=7;c.beginPath();c.arc(478,84,40,0,TAU);c.stroke();
  for(let i=0;i<12;i++){const a=i/12*TAU;line(c,478+Math.sin(a)*30,84-Math.cos(a)*30,478+Math.sin(a)*35,84-Math.cos(a)*35,'#274156',3);}
  line(c,478,84,478,60,'#274156',5);
  if(alt)line(c,478,84,456,96,'#274156',5);else line(c,478,84,500,96,'#274156',5);
  circ(c,478,84,5,'#e63946');
  // cabinets + hanging pans (diff 4: a pan missing)
  c.fillStyle='#2a9d8f';c.fillRect(24,44,128,86);
  c.strokeStyle='#1d6f65';c.lineWidth=4;c.strokeRect(32,52,52,70);c.strokeRect(92,52,52,70);
  circ(c,78,88,4,'#ffd23f');circ(c,98,88,4,'#ffd23f');
  line(c,24,152,152,152,'#8a5a44',5);
  const pan=(x)=>{line(c,x,152,x,168,'#555',4);circ(c,x,190,20,'#6c757d');circ(c,x,190,14,'#adb5bd');};
  pan(48);if(!alt)pan(92);pan(134);
  // fridge + magnets (diff 5: magnet shape/colour)
  rr(c,448,150,88,222,12);c.fillStyle='#e9ecef';c.fill();c.strokeStyle='#adb5bd';c.lineWidth=3;c.stroke();
  line(c,448,226,536,226,'#adb5bd',4);line(c,462,176,462,212,'#6c757d',5);line(c,462,240,462,282,'#6c757d',5);
  circ(c,492,182,8,'#e63946');circ(c,516,202,8,'#ffd23f');
  if(alt){poly(c,[[492,252],[504,274],[480,274]],'#8338ec');}else circ(c,492,264,9,'#2a9d8f');
  rr(c,486,292,40,30,3);c.fillStyle='#fff3d6';c.fill();txt(c,'milk',506,307,11,'#8a5a44');
  // counter + stove + pot
  c.fillStyle='#8a5a44';c.fillRect(16,262,300,16);
  c.fillStyle='#f1fa8c';c.fillRect(16,278,300,94);
  c.fillStyle='#e9c46a';for(const x of[28,104,228]){c.fillRect(x,290,64,70);}
  c.fillStyle='#495057';c.fillRect(168,278,76,94);
  circ(c,188,300,13,'#212529');circ(c,224,300,13,'#212529');circ(c,188,332,13,'#212529');circ(c,224,332,13,'#212529');
  // kettle steam
  ell(c,206,262,26,18,'#e63946');line(c,182,258,164,246,'#e63946',7);
  c.strokeStyle='rgba(120,140,160,.7)';c.lineWidth=4;c.lineCap='round';
  for(const dx of[-10,4]){c.beginPath();c.moveTo(206+dx,238);c.quadraticCurveTo(198+dx,224,208+dx,212);c.stroke();}
  // fruit bowl (diff 6: apple -> orange count)
  poly(c,[[52,262],[132,262],[116,286],[68,286]],'#3d6e8f');
  circ(c,70,252,15,'#e63946');circ(c,94,246,15,alt?'#f4842b':'#e63946');circ(c,116,252,15,'#ffd23f');
  ell(c,94,230,8,5,'#40916c');
  // mug (diff 7: colour)
  rr(c,262,236,30,26,5);c.fillStyle=alt?'#8338ec':'#2a9d8f';c.fill();
  c.strokeStyle=alt?'#8338ec':'#2a9d8f';c.lineWidth=5;c.beginPath();c.arc(296,249,9,-1.2,1.2);c.stroke();
  // table, chairs, cat
  ell(c,392,332,86,20,'#b07d4f');c.fillStyle='#8a5a44';c.fillRect(384,332,14,52);
  rr(c,318,322,14,58,5);c.fillStyle='#7a4b2a';c.fill();rr(c,452,322,14,58,5);c.fill();
  circ(c,392,314,17,'#fff');circ(c,392,314,11,'#f4a261');
  // cat asleep on rug
  ell(c,150,424,42,18,'#f4a261');circ(c,188,414,17,'#f4a261');
  poly(c,[[176,402],[180,388],[190,400]],'#f4a261');poly(c,[[192,400],[202,388],[204,404]],'#f4a261');
  c.strokeStyle='#c96f2e';c.lineWidth=4;c.beginPath();c.arc(112,418,16,2.6,5.4);c.stroke();
  line(c,180,414,188,414,'#5b3a29',3);line(c,194,414,202,414,'#5b3a29',3);
  txt(c,'EMBER KITCHEN',92,24,14,'#8a5a44');
}

/* ---------------- GARDEN ---------------- */
function garden(c,alt){
  grad(c,0,0,PW,300,[[0,'#8ecae6'],[1,'#e0f4f8']]);
  circ(c,66,62,34,'#ffd23f');circ(c,66,62,26,'#ffe27a');
  cloud(c,210,58,.9);cloud(c,430,44,.7);
  if(!alt)cloud(c,330,104,.55); // diff 1: small cloud missing
  // rolling ground
  poly(c,[[0,300],[160,258],[360,292],[560,262],[560,460],[0,460]],'#74c69d');
  poly(c,[[0,356],[220,322],[560,352],[560,460],[0,460]],'#40916c');
  // fence (diff 2: one plank colour)
  for(let i=0;i<9;i++){const x=330+i*26;c.fillStyle=(alt&&i===4)?'#e63946':'#f1faee';c.fillRect(x,238,18,74);poly(c,[[x,238],[x+9,224],[x+18,238]],(alt&&i===4)?'#e63946':'#f1faee');}
  c.fillStyle='rgba(0,0,0,.08)';c.fillRect(326,258,234,8);c.fillRect(326,288,234,8);
  // tree + apples (diff 3: apple count)
  poly(c,[[118,340],[134,220],[150,340]],'#7a4b2a');
  line(c,134,252,92,214,'#7a4b2a',10);line(c,134,240,178,206,'#7a4b2a',10);
  for(const[x,y,r]of[[134,150,74],[82,188,48],[188,188,50],[134,104,48]])circ(c,x,y,r,'#2d6a4f');
  for(const[x,y,r]of[[110,132,44],[164,140,42],[134,186,46]])circ(c,x,y,r,'#40916c');
  const apples=[[96,150],[150,112],[186,176],[118,206],[168,214]];
  apples.forEach(([x,y],i)=>{if(alt&&i===3)return;circ(c,x,y,10,'#e63946');ell(c,x+5,y-10,6,4,'#74c69d');});
  // birdhouse (diff 4: roof colour)
  line(c,474,330,474,238,'#7a4b2a',8);
  c.fillStyle='#f4a261';c.fillRect(446,188,56,52);
  poly(c,[[438,190],[474,158],[510,190]],alt?'#4361ee':'#c75146');
  circ(c,474,208,12,'#5b3a29');line(c,462,230,486,230,'#7a4b2a',5);
  circ(c,474,184,7,'#3d6e8f');ell(c,474,196,8,7,'#a8dadc'); // bird peeking
  // shed left-back
  c.fillStyle='#e9c46a';c.fillRect(238,238,84,72);poly(c,[[230,240],[280,206],[330,240]],'#8a5a44');
  c.fillStyle='#5b3a29';c.fillRect(264,262,30,48);circ(c,288,288,3,'#ffd23f');
  rr(c,244,252,16,16,2);c.fillStyle='#a8dadc';c.fill();
  // stone path (diff 5: a stone missing)
  const stones=[[280,330,30],[268,362,36],[286,398,44],[272,436,52]];
  stones.forEach(([x,y,r],i)=>{if(alt&&i===1)return;ell(c,x,y,r,r*.42,'#ced4da');ell(c,x-6,y-4,r*.6,r*.26,'#e9ecef');});
  // flower beds (diff 6: tulip colour)
  const flower=(x,y,petal)=>{line(c,x,y,x,y-22,'#2d6a4f',4);ell(c,x-8,y-10,8,4,'#40916c');
    for(const dx of[-8,0,8])ell(c,x+dx,y-30,7,12,petal);circ(c,x,y-24,5,'#ffd23f');};
  flower(56,420,alt?'#8338ec':'#ff8fab');flower(96,436,'#ffd23f');flower(140,418,'#ff8fab');
  flower(420,428,'#ffd23f');flower(466,414,'#ff8fab');flower(512,434,'#e63946');
  for(let i=0;i<40;i++){const x=14+((i*97)%532),y=330+((i*53)%116);circ(c,x,y,3,i%3?'#ffffff':'#ffd23f');}
  // watering can (diff 7: colour)
  const can=alt?'#e63946':'#3d6e8f';
  rr(c,356,384,52,38,8);c.fillStyle=can;c.fill();
  poly(c,[[408,392],[440,372],[446,384],[412,406]],can);circ(c,444,378,9,can);
  c.strokeStyle=can;c.lineWidth=6;c.beginPath();c.arc(382,384,18,Math.PI,TAU);c.stroke();
  // butterfly
  const bf='#8338ec';
  ell(c,238,150,16,10,bf);ell(c,270,150,16,10,bf);ell(c,242,166,12,8,bf);ell(c,266,166,12,8,bf);
  ell(c,254,158,5,16,'#333');line(c,254,144,242,130,'#333',3);line(c,254,144,266,130,'#333',3);
  // hedge + gnome-ish mushroom
  ell(c,60,340,66,30,'#2d6a4f');ell(c,510,348,62,28,'#2d6a4f');
  poly(c,[[196,420],[222,420],[214,392],[204,392]],'#f1faee');
  c.fillStyle='#e63946';c.beginPath();c.arc(209,394,24,Math.PI,TAU);c.fill();
  circ(c,198,382,5,'#fff');circ(c,218,378,4,'#fff');
  txt(c,'EMBER GARDEN',280,24,14,'rgba(39,65,86,.75)');
}

export const SCENES = [
  { id:'harbor', name:'Ember Harbor', draw:harbor, diffs:[
    [478,64,'The sun changed colour'],[140,132,'A seagull vanished'],[139,231,'House windows lit up'],
    [477,169,'Lighthouse stripes changed'],[490,65,'The flag changed colour'],[176,265,'Sail stripe gone'],
    [504,380,'The buoy changed colour'] ] },
  { id:'kitchen', name:'Ember Kitchen', draw:kitchen, diffs:[
    [210,100,'Curtains changed colour'],[280,160,'The flower changed colour'],[489,90,'The clock tells another time'],
    [92,190,'A hanging pan is missing'],[492,264,'Fridge magnet changed'],[94,246,'An apple became an orange'],
    [277,249,'The mug changed colour'] ] },
  { id:'garden', name:'Ember Garden', draw:garden, diffs:[
    [330,104,'A small cloud vanished'],[443,268,'One fence plank is red'],[118,206,'An apple is missing'],
    [474,172,'Birdhouse roof changed'],[268,362,'A stepping stone is gone'],[56,390,'Tulips changed colour'],
    [382,403,'Watering can changed colour'] ] },
];
