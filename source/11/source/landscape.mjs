// Original illustration for Rill. The site serves three rendered WebPs.
import {readFileSync, writeFileSync} from 'node:fs';
import {startChrome, openTab, CPU_GL} from '../.agents/skills/design-taste-frontend/scripts/lib/browser.mjs';

function paint({phone,tablet,base,preview}){
  const width=phone?480:tablet?1000:1440, height=phone?780:tablet?890:960;
  const scale=preview?1:phone?2.5:1.75;
  const canvas=document.createElement('canvas');
  canvas.width=width*scale;
  canvas.height=height*scale;
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  c.scale(scale,scale);
  let seed=41603;
  const {floor,sin,cos,PI,pow,abs,min,max,round}=Math;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  const range=(a,b)=>a+rand()*(b-a);
  const table=Array.from({length:8192},()=>range(-1,1));
  function noise(x){
    const t=x-floor(x);
    return table[floor(x)&8191]*(1-t)+table[(floor(x)+1)&8191]*t;
  }
  const rock=(x,n)=>noise(n+x*.025)*5 +noise(2*n+x*.091)*3.5+noise(3*n+x*.18)*2+noise(4*n+x*.54)*1.2+noise(6*n+x*1.8)*.7;
  const lerp=(p,q,t)=>p+(q-p)*t;
  function colorRamp(x0,y0,x1,y1,stops){
    const g=c.createLinearGradient(x0,y0,x1,y1);
    stops.forEach(([s,color])=>g.addColorStop(s,color));
    return g;
  }
  const wash=(y1,y2,stops)=>colorRamp(0,y1,0,y2,stops);
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function polyFill(points,color){
    c.fillStyle=color;c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.closePath();c.fill();
  }
  function haze(x,y,w,h,color){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    rect(g,-1,-1,2,2);c.restore();
  }
  function disk(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill();
  }
  function cloud(x,y,w,h,tint){
    // Distant cirrus collected in ragged sheets.
    const pts=[], n=range(0,256);
    for (let i=0;i<=w;i+=1.2){
      const u=i/w;
      const a=.5-.5*cos(2*PI*u);
      const bell=pow(a,.55);
      const dy=noise(n+i*.007)*.4+noise(n*3+i*.03)*.18+noise(n*6+i*.125)*.06;
      pts.push([x+i,y-bell*h*(.7+dy)+noise(n+i*.72)*.65]);
    }
    for(let i=w;i>0;i-=1.5)pts.push([x+i,y+noise(n*7+i*.022)*1.3+sin(i*.021)*1.1+noise(n+i*.9)*.6]);
    polyFill(pts,tint);
  }
  function gull(x,y,size,angle,ink){
    c.save();c.fillStyle=ink;c.translate(x,y);c.rotate(angle);c.scale(size,size);
    const wings=new Path2D('M-14 -5 Q-6 -5 0 -0.7 Q5 -6 13 -7 Q5 -4 0 2.5 Q-5 -2.8 -14 -5');
    c.fill(wings);c.restore();
  }
  function ridge(line,k,rough=1){
    const pts=[];
    let at=1;
    for(let x=0;x<=1441;x+=.5){
      while(at<line.length-1&&x>line[at][0])at++;
      const [ax,ay]=line[at-1],[bx,by]=line[at];
      const y=lerp(ay,by,(x-ax)/(bx-ax))+rock(x,k)*rough;
      pts.push([x,y]);
    }
    return pts;
  }
  const getHeight=(pts,x)=>pts[min(pts.length-1,max(0,round(x*2)))][1];
  function land(pts,end,color){
    c.fillStyle=color;c.beginPath();c.moveTo(0,end);
    for(const [x,y] of pts)c.lineTo(x,y);
    c.lineTo(1441,end);c.closePath();c.fill();
  }
  function faces(pts,sign,light,dark,scale=1){
    // Facets and patches of snow follow the ridge.
    const spans=230;
    for(let i=0;i<spans;i++){
      const x=range(0,1440), w=range(6,43)*scale;
      const y=getHeight(pts,x);
      const dip=range(20,128)*scale, reach=range(.2,1.2)*dip;
      const branch=[];
      for(let t=0;t<=w;t+=1){
        const px=x+sign*t;
        branch.push([px,getHeight(pts,px)-.3]);
      }
      const dx=range(.2,.55)*w;
      for(let j=1;j<=42;j++){
        const t=j/42;
        branch.push([x+sign*(w*(1-t)+reach*t+rock(j*.8,i)*.42+sin(9*t+i)*dx*(1-t)*.56),lerp(getHeight(pts,x+sign*w),y+dip,t)+noise(4*i+t*5)*3]);
      }
      for(let j=42;j>=0;j--){
        const t=j/42;
        branch.push([x+sign*(reach*t+rock(j*.8,341+i)*.5*t+sin(12*t)*w*(.45-t*.33)),y+dip*t+noise(3*i+t*5)*3]);
      }
      c.globalAlpha=range(.11,.42);
      polyFill(branch,i%5===1?dark:light);
    }
    c.globalAlpha=1;
  }
  function fir(x,y,h,ink){
    const half=h*range(.1,.165), lean=range(-.05,.05)*h;
    const pts=[[x+lean,y-h]];
    const layers=min(23,max(6,floor(h/4)));
    for(const side of [1,-1]){
      const branches=[];
      for(let i=1;i<=layers;i++){
        const t=i/layers;
        const dx=half*side*pow(t,.78)*range(.67,1.1);
        const tx=x+lean*(1-t);
        const yy=y-h+t*h*.87;
        branches.push([tx+dx*range(.15,.46), yy-.085*h],[tx+dx*.67,yy-.04*h],[tx+dx,yy+range(-.04,.02)*h],[tx+dx*.6,yy-.013*h],[tx+dx*range(.4,.85),yy+.025*h]);
      }
      if(side===1)pts.push(...branches,[x+.013*h,y-h*.14],[x+.015*h,y]);
      else pts.push([x-.014*h,y],[x-.011*h,y-h*.1],...branches.reverse());
    }
    polyFill(pts,ink);
  }
  function treeline(pts,color,small,large,step){
    for(let x=-3;x<1445;x+=range(.7,1.65)*step){
      const h=range(small,large)*(.8+.32*noise(x/48+35));
      fir(x,getHeight(pts,x)+h*.18,h,color);
    }
  }
  return new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>{
      c.drawImage(img,0,0,width,height);
      // Each crop gets its own composition. Keep natural proportions for the sun and birds.
      const horizon=phone?435:552;
      rect(wash(0,horizon,[[0,'#c5e0ffc7'],[.34,'#e6effa70'],[.61,'#fff3e5b5'],[.87,'#ffceabb0'],[1,'#ecadacda']]),0,0,width,horizon+1);
      const sx=phone?399:tablet?851:1220,sy=phone?320:tablet?310:302,r=phone?22:tablet?38:51;
      haze(sx,sy,r*6,r*4,'#ffdcaaae');
      haze(sx,sy,r*2.8,r*2.8,'#ffe0acb2');
      disk(sx,sy,r,wash(sy-r,sy+r,[[0,'#ff8d57'],[1,'#ffbf73']]));
      c.save();
      if(phone){c.translate(0,162);c.scale(1/3,.50)}
      if(tablet){c.translate(0,42);c.scale(1000/1440,.91)}
      for(const [x,y,w,h] of [[-76,200,272,12],[-59,232,382,9],[71,219,296,11],[94,245,320,11],[10,257,218,9],[255,231,197,4],[1088,230,307,7],[1263,202,249,12],[1140,241,445,9],[1235,256,260,17],[993,270,298,5],[1162,322,280,5],[1090,327,314,6],[-85,281,435,8],[11,303,411,19],[1175,338,420,9],[800,355,523,13],[185,321,343,8]]){
        cloud(x,y,w,h,wash(y-h,y+1,[[0,'#ffffff99'],[1,'#fff3e692']]));
        for(let k=0;k<7;k++){
          const len=range(.08,.56)*w;
          cloud(range(x-.1*w,x+w-len),y+range(1,13),len,range(1,4),'#fff6eb70');
        }
      }
      for(let j=0;j<66;j++){
        const x=range(-200,1300),y=range(345,445);
        cloud(x,y,range(60,540),range(2,14),j%3?'#fff2e5a0':'#fdba9f5c');
      }
      // The lake sits behind several interlocking wooded headlands.
      rect(wash(490,968,[[0,'#ffd1b1'],[.15,'#ebdadd'],[.38,'#8bb7e2'],[.58,'#bddbf3'],[1,'#f8fbff']]),0,484,1440,920);
      let line=ridge([[0,360],[85,408],[216,386],[266,357],[295,379],[346,334],[400,390],[426,372],[500,404],[560,382],[656,445],[856,414],[957,356],[987,360],[1023,333],[1081,385],[1133,350],[1172,381],[1205,365],[1251,391],[1362,349],[1442,365]],1,.87);
      land(line,520,wash(325,520,[[0,'#edae98'],[.53,'#f2c5b3'],[1,'#ebc3b9']]));
      c.save();c.clip();faces(line,1,'#fff2ce','#bc8c95',.5);c.restore();
      line=ridge([[0,336],[43,317],[84,328],[135,291],[151,307],[169,315],[193,350],[228,360],[295,401],[355,423],[403,418],[474,427],[574,478],[660,465],[913,490],[1002,446],[1075,433],[1137,421],[1221,376],[1257,363],[1284,339],[1313,356],[1325,346],[1399,297],[1442,318]],93,1.14);
      land(line,516,wash(285,515,[[0,'#859acc'],[.4,'#a7a5d0'],[.8,'#dbbbca'],[1,'#f7d4c1']]));
      c.save();c.clip();
      faces(line,1,'#fed7c3','#567ebc',.98);
      faces(line,-1,'#93a0cd','#777dab',.74);
      c.restore();
      line=ridge([[0,339],[49,396],[90,400],[158,370],[177,379],[232,409],[251,410],[329,451],[374,454],[470,481],[664,515],[811,512],[1001,470],[1115,445],[1180,450],[1211,411],[1238,422],[1294,382],[1306,382],[1369,340],[1400,365],[1442,337]],23,.78);
      land(line,550,wash(350,555,[[0,'#5378b3'],[.43,'#728fca'],[.76,'#aab3d6'],[1,'#f0cfca']]));
      c.save();c.clip();faces(line,-1,'#8e9dcb','#4666a7',.81);c.restore();
      haze(1201,430,488,132,'#ffc5aa85');haze(380,460,571,110,'#ffccb273');
      line=ridge([[0,399],[52,408],[137,433],[175,431],[203,447],[249,466],[313,470],[383,493],[909,554],[1022,506],[1137,492],[1204,463],[1245,450],[1308,453],[1365,432],[1442,406]],148,.81);
      let tint=wash(394,554,[[0,'#4164a2'],[.6,'#6688c0'],[1,'#b1b9d9']]);
      land(line,552,tint);treeline(line,tint,3,9,.98);
      const reflection=wash(552,960,[[0,'#849fd235'],[.36,'#eab1a615'],[.68,'#4191ee40'],[1,'#ebf6ff8a']]);
      rect(reflection,0,552,1440,410);
      for(let i=0;i<3650;i++){
        const dy=pow(rand(),2)*399;
        const y=552+dy, x=range(-76,1440);
        const f=dy/400;
        const len=range(2,58)*(1.2+1.3*f);
        const glimmer=abs(x+len*.5-1195)<range(2,88+dy*.5);
        rect(glimmer?'#ffe5bea9':rand()<.5?'#ffffff58':'#467ccf28',x,y,len,range(.2,1)*(1+f*1.3));
      }
      // The forests grow larger towards the edge of the picture.
      function cape(nodes,depth,n,amount,cols,step){
        const pts=ridge(nodes,n,amount*.32);
        const pigment=wash(depth-160,depth,[[0,cols[0]],[1,cols[1]]]);
        c.save();c.beginPath();c.rect(0,0,1440,depth);c.clip();
        land(pts,depth,pigment);
        treeline(pts,pigment,5,amount*19,step);
        c.restore();
        for(let i=0;i<670;i++){
          let x=range(0,1440);
          if(getHeight(pts,x)<depth)rect(cols[1]+'66',x,depth+range(0,9*amount),range(3,73),range(.4,2.2));
        }
      }
      cape([[0,426],[64,440],[168,495],[236,503],[302,536],[453,573],[560,632],[850,632],[944,583],[1166,523],[1288,482],[1338,440],[1442,391]],573,139,1.2,['#194284','#5880b4'],1.22);
      cape([[0,462],[129,533],[192,547],[354,603],[940,717],[1095,633],[1180,572],[1313,537],[1395,501],[1442,458]],596,207,1.8,['#183b74','#365f98'],1.51);
      cape([[0,510],[56,541],[138,591],[254,627],[390,679],[1070,761],[1230,666],[1318,615],[1350,587],[1442,560]],638,292,2.5,['#153575','#25477e'],1.98);
      cape([[0,577],[76,642],[145,656],[226,710],[615,893],[919,914],[1212,735],[1311,680],[1442,604]],700,102,3.5,['#122c5b','#193667'],3);
      for(const [x,y,h] of [[-3,658,232],[29,676,156],[54,662,111],[1422,682,211],[1399,691,132],[1370,692,94],[1324,692,66],[111,691,87],[75,676,104]])fir(x,y,h,'#142f5b');
      for(const [x,y,h] of [[0,709,269],[17,704,143],[70,711,109],[119,706,72],[1361,704,131],[1395,710,213],[1435,704,280]])fir(x,Math.min(y,700),h,'#102650');
      // Reflections break up at the near shoreline.
      for(let j=0;j<680;j++){
        const depth=pow(rand(),1.9)*55, aside=range(-46,222), x=rand()>.5 ? aside : 1440-aside;
        const color=rand()<.38?'#fff5db77':'#1b3761'+floor(123*(1-depth/55)).toString(16).padStart(2,'0');
        rect(color,x,700+depth,range(2,42),range(.5,1.8));
      }
      c.restore();
      // A few scale cues above the valley.
      if(phone){
        gull(67,307,.55,-.1,'#3b577a');
        gull(81,300,.42,.17,'#3b577a');
        gull(100,307,.3,.08,'#486184');
      } else {
        for(const [x,y,s,r] of [[224,242,.82,.12],[250,226,.5,-.09],[205,222,.35,.15],[266,237,.28,.04],[1152,319,.32,.14],[1130,312,.42,-.06]])
          gull(tablet ? x*.693 + (x<500?-58:48):x,tablet ? y+17:y,tablet?s*.81:s,r,'#44577a');
      }
      const finish=phone?height*.9:height;
      rect(wash(finish*.66,finish,[[0,'#f8fbff00'],[.6,'#f8fbff42'],[.85,'#f8fbffcc'],[1,'#f8fbff']]),0,0,width,height);
      // Fine print grain softens flat color and distant transitions.
      const pixels=c.getImageData(0,0,canvas.width,canvas.height), bytes=pixels.data;
      for(let j=0;j<bytes.length;j+=4){
        const v=(floor(j/4/canvas.width)/scale)/finish;
        const grain=(rand()+rand()-1)*max(0,min(1,(1-v)*6))*lerp(6,22,min(1,v*1.7));
        bytes[j]+=grain;bytes[j+1]+=grain;bytes[j+2]+=grain;
      }
      c.putImageData(pixels,0,0);
      resolve(canvas.toDataURL('image/webp',preview ? .96 : .815).split(',')[1]);
    };
    img.src='data:image/png;base64,'+base;
  });
}

const chrome=startChrome({args:CPU_GL});
const preview=process.argv.includes('--preview');
try{
  await chrome.ready;
  const tab=await openTab(chrome);
  for(const id of ['wide','tablet','phone']){
    const phone=id==='phone',tablet=id==='tablet';
    const data=await tab.evaluate(paint,{phone,tablet,preview,base:readFileSync('.taste-skill/gradient/morning/'+(phone?'phone':'wide')+'.png','base64')});
    const file=(preview?'checks/':'site/assets/')+'river-'+id+'.webp';
    const buffer=Buffer.from(data,'base64');
    writeFileSync(file,buffer);
    console.log(file,buffer.length);
  }
  await tab.close();
} finally {await chrome.close()}
