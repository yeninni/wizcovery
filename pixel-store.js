/* Pixel shop renderer and decorative route guide. Not location tracking. */
const PixelStore=(()=>{
  const NS='http://www.w3.org/2000/svg';
  function create({svg,zones,geometry,project,onRouteRequest}){
    const el=(tag,attrs={},parent=svg)=>{const n=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));parent.append(n);return n};
    svg.replaceChildren();svg.classList.add('pixel-map');svg.setAttribute('viewBox','-30 30 850 500');svg.setAttribute('aria-label','픽셀 아트 팀스토어 배치도와 유니폼 안내 캐릭터');
    const canvas=document.createElement('canvas');canvas.width=425;canvas.height=250;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    const xy=(x,y,z=0)=>{const p=project(x,y,z);return [Math.round((p[0]+30)/2),Math.round((p[1]-30)/2)]};
    const poly=(corners,color)=>{ctx.fillStyle=color;ctx.beginPath();corners.forEach((p,i)=>{const q=xy(...p);i?ctx.lineTo(...q):ctx.moveTo(...q)});ctx.closePath();ctx.fill()};
    const line=(a,b,color,width=1)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...xy(...a));ctx.lineTo(...xy(...b));ctx.stroke()};
    const block=(x,y,w,d,h,top,left='#b69a7b',right='#9a7b62')=>{poly([[x,y+d,0],[x+w,y+d,0],[x+w,y+d,h],[x,y+d,h]],left);poly([[x+w,y,0],[x+w,y+d,0],[x+w,y+d,h],[x+w,y,h]],right);poly([[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]],top)};
    // Chunky floor edge, individual wood tiles, and two cutaway walls.
    poly([[0,100,0],[100,100,0],[100,100,-7],[0,100,-7]],'#a48b71');poly([[100,0,0],[100,100,0],[100,100,-7],[100,0,-7]],'#806a58');
    const tiles=['#f8dfbb','#f3d6ae','#f5d9b4','#fbe5c8'];
    for(let y=0;y<100;y+=10)for(let x=0;x<100;x+=10){
      poly([[x,y,0],[x+10,y,0],[x+10,y+10,0],[x,y+10,0]],tiles[((x/10)*3+y/10)%4]);
      line([x,y,0],[x+10,y,0],'#dec09c');
      line([x,y,0],[x,y+10,0],'#e7cba9');
    }
    poly([[0,0,0],[0,100,0],[0,100,65],[0,0,65]],'#eddfd5');
    poly([[0,0,0],[100,0,0],[100,0,65],[0,0,65]],'#303039');
    poly([[0,0,60],[100,0,60],[100,0,65],[0,0,65]],'#e83842');
    poly([[0,0,60],[0,100,60],[0,100,65],[0,0,65]],'#f8ecdf');
    for(let i=3;i<100;i+=6){
      line([0,i,4],[0,i,59],'#dfcec2');
      line([i,0,4],[i,0,59],'#3c3c47');
    }
    ctx.save();
    ctx.translate(...xy(47,0,48));
    ctx.transform(1,.486,0,1,0,0);
    ctx.textAlign='center';
    ctx.fillStyle='#fffaf4';
    ctx.font='bold 13px sans-serif';
    ctx.fillText('kt wiz',0,0);
    ctx.fillStyle='#f3474c';
    ctx.fillRect(12,-15,3,3);
    ctx.restore();

    const fixtureOrder=Object.keys(geometry).sort((a,b)=>{const u=geometry[a],v=geometry[b];return u[0]+u[1]+u[2]+u[3]-v[0]-v[1]-v[2]-v[3]});
    const rect=(x,y,width,height,color)=>{
      ctx.fillStyle=color;
      ctx.fillRect(x,y,width,height);
    };
    const shirt=(x,y,color)=>{
      rect(x-5,y-9,11,5,'#292631');
      rect(x-4,y-10,9,12,'#292631');
      rect(x-4,y-8,9,3,color);
      rect(x-3,y-9,7,10,color);
      rect(x-1,y-9,3,2,'#bf3944');
      rect(x-2,y-5,5,1,color==='#faf4e6'?'#302a30':'#fff2e7');
      rect(x-2,y-3,1,3,'#302a3038');
      rect(x+2,y-3,1,3,'#302a3038');
    };
    const cap=(x,y,color)=>{
      rect(x-5,y-5,9,5,'#302a31');
      rect(x-3,y-7,6,2,'#302a31');
      rect(x-4,y-5,7,4,color);
      rect(x-2,y-6,4,2,color);
      rect(x-6,y-1,8,2,'#302a31');
      rect(x-1,y-4,2,2,color==='#fff4da'?'#302a31':'#fff4da');
    };
    const mascot=(x,y,color,detail)=>{
      rect(x-5,y-7,11,8,'#302a31');
      rect(x-3,y-9,7,2,'#302a31');
      rect(x-4,y-6,9,6,color);
      rect(x-2,y-8,5,2,color);
      rect(x-2,y-5,1,2,'#302a31');
      rect(x+2,y-5,1,2,'#302a31');
      rect(x-1,y-2,3,1,detail);
    };
    for(const id of fixtureOrder){const [x,y,w,d,h]=geometry[id],outside=id==='marking-service',goods=id.startsWith('goods'),checkout=['checkout','selfcheckout'].includes(id);
      block(x,y,w,d,h,outside?'#7eafbc':checkout?'#54515b':'#f0dec0',outside?'#4a829c':checkout?'#36313c':'#cfb48d',outside?'#356782':checkout?'#292630':'#a78b6d');
      if(id==='uniform'||id==='lastseason'){
        const rail=id==='uniform'?'#da3e48':'#514a4a';
        line([x+1,y+d/2,0],[x+1,y+d/2,h+20],rail,2);
        line([x+w-1,y+d/2,0],[x+w-1,y+d/2,h+20],rail,2);
        line([x+1,y+d/2,h+20],[x+w-1,y+d/2,h+20],rail,2);
        ['#faf4e6','#414552','#db424a','#faf4e6','#414552'].forEach((color,j)=>{
          shirt(...xy(x+w*(j+.5)/5,y+d/2,h+2),color);
        });
      }else if(id==='uniform-round'){
        shirt(...xy(x+w/2,y+d/2,h+4),'#faf4e6');
      }else if(goods){
        for(let j=0;j<5;j++){
          const [px,py]=xy(x+w/2,y+3+j*6,h+2);
          if(id==='goods1'){
            cap(px,py,['#414552','#fff4da','#db424a'][j%3]);
          }else if(id==='goods2'){
            mascot(px,py,j%2?'#fff4da':'#48404d','#e26573');
          }else{
            rect(px-4,py-6,8,8,'#302a31');
            rect(px-3,py-5,6,6,['#db424a','#75a9bb','#eee0c5'][j%3]);
            rect(px-1,py-4,3,4,'#fff4e7');
          }
        }
      }else if(checkout){
        const count=id==='selfcheckout'?3:1;
        for(let j=0;j<count;j++){
          const [px,py]=xy(x+w*(j+.5)/count,y+d/2,h+2);
          rect(px-6,py-12,12,9,'#272932');
          rect(px-5,py-11,10,6,'#9adbd0');
          rect(px-1,py-3,2,4,'#272932');
          rect(px-7,py+1,14,3,'#ed4954');
        }
      }else if(id==='collab'){
        ['#abd66c','#f093aa','#a1cce9','#f2cb77'].forEach((color,j)=>{
          const [px,py]=xy(x+w*((j%2)+.5)/2,y+d*(j<2?.28:.73),h+3);
          mascot(px,py,color,'#cf535c');
          if(j===0||j===3)cap(px,py-7,j===0?'#414552':'#fff4da');
        });
      }else if(outside){
        const [px,py]=xy(x+6,y+d/2,h+7);
        rect(px-6,py-5,12,10,'#353641');
        rect(px-5,py-4,10,4,'#e8d4ac');
        rect(px-3,py+3,6,1,'#d45165');
        shirt(...xy(x+19,y+d/2,h+2),'#faf4e6');
      }else{
        [1,16,64,27].forEach((number,j)=>{
          const [px,py]=xy(x+w*(j+.5)/4,y+d/2,h+1);
          rect(px-7,py-9,14,11,'#322a30');
          rect(px-6,py-8,12,9,'#fff5e3');
          rect(px-6,py-8,12,1,'#de454b');
          ctx.font='bold 7px sans-serif';
          ctx.textAlign='center';
          ctx.fillStyle='#a22435';
          ctx.fillText(number,px,py-1);
        });
      }
    }
    const entrance=xy(50,95,0);ctx.fillStyle='#db5b68';ctx.fillRect(entrance[0]-13,entrance[1]-3,26,7);ctx.fillStyle='#f2b8b4';for(let x=entrance[0]-11;x<entrance[0]+12;x+=4)ctx.fillRect(x,entrance[1]-2,2,5);
    el('image',{href:canvas.toDataURL(),x:-30,y:30,width:850,height:500,class:'pixel-scene-image','aria-hidden':'true'});
    const path=el('polyline',{id:'path',points:'',class:'pixel-route','aria-hidden':'true'});
    // Transparent, keyboard-accessible hit areas retain all original zone actions.
    for(const id of fixtureOrder){
      const [x,y,w,d,h]=geometry[id];
      const group=el('g',{class:'fixture pixel-fixture','data-zone':id,role:'button',tabindex:0,'aria-label':zones[id].title,'aria-pressed':'false'});
      el('polygon',{points:[[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]].map(p=>project(...p).join(',')).join(' '),class:'top-face'},group);
      const [labelX,labelY]=project(x+w/2,y+d/2,h+(id==='uniform'||id==='lastseason'?37:26));
      const badge=el('rect',{class:'pixel-zone-badge',rx:5},group);
      const label=el('text',{x:labelX,y:labelY,'text-anchor':'middle',class:'pixel-zone-label','aria-hidden':'true'},group);
      label.textContent=id.startsWith('goods')?'굿즈 '+id.slice(-1):id==='uniform-round'?'유니폼':id==='marking-service'?'외부 마킹':zones[id].title;
      const badgeWidth=[...label.textContent].length*12+10;
      for(const [name,value] of Object.entries({x:labelX-badgeWidth/2,y:labelY-12,width:badgeWidth,height:17})){
        badge.setAttribute(name,value);
      }
      group.addEventListener('keydown',e=>{
        if(e.key==='Enter'||e.key===' '){
          e.preventDefault();
          group.dispatchEvent(new MouseEvent('click',{bubbles:true}));
        }
      });
    }
    const outdoor=project(72,126,0);const outsideText=el('text',{x:outdoor[0],y:outdoor[1],class:'pixel-outside'});outsideText.textContent='OUTSIDE 외부 마킹';
    const marker=el('g',{id:'destination-pin','aria-hidden':'true',class:'pixel-destination'});el('path',{d:'M-6-18H6V-6H3V-3H0V0H-3V-6H-6Z',fill:'#e34b63',stroke:'#fff4e1','stroke-width':2},marker);el('rect',{x:-2,y:-14,width:4,height:4,fill:'#fff3da'},marker);
    let frames,artReady=false,artFailed=false,lastDirection='front',lastFrame=1;
    const avatar=el('g',{id:'guide-avatar','aria-hidden':'true',style:'pointer-events:none'});const avatarShadow=el('ellipse',{cx:0,cy:0,rx:15,ry:5,fill:'#544145',opacity:.16},avatar);const avatarImage=el('image',{x:-32,y:-94,width:64,height:96,class:'pixel-sprite character-premium',visibility:'hidden'},avatar);
    const panel=document.createElement('section');panel.className='pixel-guide';panel.setAttribute('aria-label','픽셀 캐릭터 길 안내');panel.setAttribute('aria-busy','true');
    const portraitButton=document.createElement('button');portraitButton.type='button';portraitButton.className='character-portrait';portraitButton.setAttribute('aria-label','위즈메이트 캐릭터 크게 보기');portraitButton.title='위즈메이트 크게 보기';portraitButton.disabled=true;const portrait=document.createElement('img');portrait.alt='갈색 단발머리, 흰색과 빨간색 KT 팬 유니폼을 입은 픽셀 안내 캐릭터';portrait.width=128;portrait.height=192;portrait.hidden=true;portraitButton.append(portrait);const portraitHint=document.createElement('span');portraitHint.textContent='＋';portraitHint.setAttribute('aria-hidden','true');portraitButton.append(portraitHint);
    const info=document.createElement('div');info.className='pixel-guide-copy';const name=document.createElement('strong');name.textContent='위즈메이트 길 안내';const status=document.createElement('span');status.className='pixel-guide-status';status.setAttribute('role','status');status.textContent='입구에서 기다리고 있어요.';info.append(name,status);
    const controls=document.createElement('div');controls.className='pixel-guide-controls';const play=document.createElement('button');play.type='button';play.textContent='길 안내 시작';play.className='pixel-play';const replay=document.createElement('button');replay.type='button';replay.textContent='↺';replay.title='입구부터 다시 안내';replay.setAttribute('aria-label','입구부터 다시 안내');replay.disabled=true;const loopLabel=document.createElement('label');const loop=document.createElement('input');loop.type='checkbox';loop.checked=true;loopLabel.append(loop,document.createTextNode('왕복 1회'));controls.append(play,replay,loopLabel);panel.append(portraitButton,info,controls);svg.closest('.floor-scroll').before(panel);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');let prefersReducedMotion=reduced.matches;let route=[],total=0,travel=0,mode='idle',forward=true,hold=0,request=0,last=0,elapsed=0,selected=null,hiddenResume=false,manualMotion=false;
    function setMode(next,message){
      mode=next;avatar.dataset.state=next;if(message)status.textContent=message;
      const staticDestination=mode==='arrived'&&prefersReducedMotion&&!manualMotion;
      play.textContent=mode==='walking'?'잠깐 멈추기':mode==='paused'?'계속 걷기':staticDestination?'길 안내 시작':['arrived','completed'].includes(mode)?'다시 안내':'길 안내 시작';
      replay.disabled=!route.length||!artReady;play.disabled=!selected||!artReady;
      play.setAttribute('aria-pressed',String(mode==='walking'));
    }
    function position(p,d='front',f=1){const changed=d!==lastDirection||f!==lastFrame;lastDirection=d;lastFrame=f;const q=project(p[0],p[1],0);avatar.setAttribute('transform','translate('+q.map(n=>Math.round(n/2)*2).join(',')+')');if(artReady&&changed)avatarImage.setAttribute('href',frames[d][f]);avatar.dataset.x=p[0].toFixed(2);avatar.dataset.y=p[1].toFixed(2);}
    function pointAt(distance){let rest=distance;for(let i=1;i<route.length;i++){const a=route[i-1],b=route[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(rest<=len||i===route.length-1){const f=len?Math.min(1,rest/len):0;return {p:[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],a,b}}rest-=len}return {p:route[0],a:route[0],b:route[0]};}
    function stop(){if(request)cancelAnimationFrame(request);request=0;last=0;}
    function animate(timestamp){if(prefersReducedMotion&&!manualMotion){stop();position(route.at(-1)||[50,94]);setMode(route.length?'arrived':'idle','길 안내 시작을 누르면 캐릭터가 걸어요.');return;}if(mode!=='walking'||document.hidden){request=0;return}const delta=last?Math.min((timestamp-last)/1000,.1):0;last=timestamp;elapsed+=delta;
      if(hold>0){hold-=delta;if(hold<=0){forward=false;status.textContent='입구로 복귀 중';}}
      else{travel=Math.max(0,Math.min(total,travel+(forward?1:-1)*delta*18));const reached=forward?travel>=total:travel<=0;if(reached){if(forward){if(!loop.checked){position(route.at(-1));setMode('arrived',zones[selected].title+' 도착 (안내 종료)');stop();return}status.textContent=zones[selected].title+' 도착. 잠시 후 입구로 돌아갑니다.';}else{position(route[0]);setMode('completed','입구 복귀 완료 (안내 종료)');stop();return;}hold=1.4;}}
      const q=pointAt(travel);const dx=(q.b[0]-q.a[0])*(forward?1:-1),dy=(q.b[1]-q.a[1])*(forward?1:-1);const d=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy<0?'back':'front';position(q.p,d,hold>0?1:Math.floor(elapsed*7)%4);request=requestAnimationFrame(animate);
    }
    // Reduced motion suppresses autoplay; a direct action opts in for this route only.
    function start(manual=false){if(manual)manualMotion=true;if(!route.length||(prefersReducedMotion&&!manualMotion))return;if(!artReady){setMode(artFailed?'error':'loading',artFailed?'캐릭터 원화를 불러오지 못했어요. 경로는 지도에서 확인할 수 있어요.':'안내 캐릭터 준비 중');return;}stop();setMode('walking',forward?zones[selected].title+' 이동 중':'입구로 복귀 중');request=requestAnimationFrame(animate);}
    function setRoute(raw,{manual=false}={}){stop();manualMotion=manual;route=raw?raw.trim().split(/\s+/).map(pair=>pair.split(',').map(Number)):[];if(route.length&&(route[0][0]!==50||route[0][1]!==94))route.unshift([50,94]);total=route.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-route[i][0],p[1]-route[i][1]),0);travel=0;forward=true;hold=0;elapsed=0;path.setAttribute('points',route.map(p=>project(...p,1).join(',')).join(' '));path.classList.toggle('outside-route',route.some(p=>p[1]>100));position(route[0]||[50,94]);if(!route.length){setMode('idle','입구에서 대기 중입니다. 구역을 선택하세요.');return}if(prefersReducedMotion&&!manualMotion){position(route.at(-1));setMode('arrived','길 안내 시작을 누르면 캐릭터가 걸어요.');return}start();}
    function select(id){selected=zones[id]?id:null;const g=geometry[id];marker.style.display=g?'':'none';if(g){const [x,y,w,d,h]=g;marker.setAttribute('transform','translate('+project(x+w/2,y+d/2,h+23).join(',')+')');}play.disabled=!selected||!artReady;}
    play.onclick=()=>{if(mode==='walking'){stop();setMode('paused','안내 일시정지');return}if(!route.length){onRouteRequest?.();return}if(['arrived','completed'].includes(mode)){travel=0;forward=true;hold=0;}start(true);};replay.onclick=()=>{travel=0;forward=true;hold=0;start(true)};
    reduced.addEventListener('change',event=>{prefersReducedMotion=event.matches;stop();manualMotion=false;if(mode==='completed'){position(route[0]||[50,94]);setMode('completed','입구 복귀 완료 (안내 종료)');return;}if(prefersReducedMotion){position(route.at(-1)||[50,94]);setMode(route.length?'arrived':'idle',route.length?'길 안내 시작을 누르면 캐릭터가 걸어요.':'입구에서 대기 중');}else setMode(route.length?'paused':'idle','길 안내를 시작할 수 있습니다.');});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='walking'){hiddenResume=true;stop();}else if(!document.hidden&&hiddenResume){hiddenResume=false;if(mode==='walking')start();}});
    function inspectCharacter(){
      if(!artReady)return;
      const resumeGuide=mode==='walking';if(resumeGuide){stop();setMode('paused','캐릭터 상세 보기');}
      const dialog=document.createElement('dialog');dialog.className='character-dialog';dialog.setAttribute('aria-labelledby','character-dialog-title');
      const close=document.createElement('button');close.type='button';close.className='character-dialog-close';close.textContent='닫기 ×';close.onclick=()=>dialog.close();
      const content=document.createElement('div');content.className='character-dialog-content';
      const stage=document.createElement('div');stage.className='character-stage';
      const art=document.createElement('img');art.src=frames.front[1];art.alt='정면을 보는 위즈메이트';art.width=256;art.height=384;stage.append(art);
      const bio=document.createElement('div');bio.className='character-bio';const label=document.createElement('span');label.className='character-label';label.textContent='YOUR LITTLE GAME-DAY GUIDE';
      const title=document.createElement('h2');title.id='character-dialog-title';title.textContent='위즈메이트';
      const description=document.createElement('p');description.textContent='KT 팬 유니폼을 입은 매장 안내 캐릭터. 선택한 구역까지의 경로를 보여줍니다.';
      const speech=document.createElement('div');speech.className='character-speech';speech.textContent='구역 선택 → 길 안내 시작 → 목적지 도착';
      const views=document.createElement('div');views.className='character-views';views.setAttribute('role','group');views.setAttribute('aria-label','캐릭터 방향 선택');
      let direction='front',previewFrame=1,previewRequest=0,previewStart=null,lastPreview='front:1';
      const names={front:'정면',right:'오른쪽',back:'뒷모습',left:'왼쪽'};
      for(const [id,name] of Object.entries(names)){const button=document.createElement('button');button.type='button';button.textContent=name;button.dataset.view=id;button.setAttribute('aria-pressed',String(id===direction));button.onclick=()=>{direction=id;previewStart=null;art.src=frames[id][previewFrame];art.alt=name+'으로 보는 위즈메이트';views.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));};views.append(button);}
      const motionLabel=document.createElement('label');motionLabel.className='character-motion';const motion=document.createElement('input');motion.type='checkbox';motion.checked=!prefersReducedMotion;motionLabel.append(motion,document.createTextNode('걷는 모습 미리보기'));
      bio.append(label,title,description,speech,views,motionLabel);content.append(stage,bio);dialog.append(close,content);document.body.append(dialog);
      function preview(now){if(!dialog.open)return;if(previewStart===null)previewStart=now;previewFrame=motion.checked?Math.floor((now-previewStart)/150)%4:1;const key=direction+':'+previewFrame;if(key!==lastPreview){art.src=frames[direction][previewFrame];lastPreview=key;}if(motion.checked)previewRequest=requestAnimationFrame(preview);}
      function syncPreview(){if(previewRequest)cancelAnimationFrame(previewRequest);previewStart=null;previewFrame=1;lastPreview=direction+':1';art.src=frames[direction][1];if(motion.checked)previewRequest=requestAnimationFrame(preview);}
      const reducedPreview=()=>{if(prefersReducedMotion)motion.checked=false;syncPreview();};
      motion.onchange=syncPreview;reduced.addEventListener('change',reducedPreview);
      dialog.addEventListener('close',()=>{cancelAnimationFrame(previewRequest);reduced.removeEventListener('change',reducedPreview);dialog.remove();if(resumeGuide&&mode==='paused'&&(!prefersReducedMotion||manualMotion))start();});
      dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
      dialog.showModal();syncPreview();
    }
    portraitButton.onclick=inspectCharacter;
    position([50,94]);setMode('idle','안내 캐릭터 불러오는 중');
    const ready=CharacterArt.load().then(art=>{
      frames=art.frames;artReady=true;panel.setAttribute('aria-busy','false');portrait.src=art.portrait;portrait.hidden=false;portraitButton.disabled=false;avatarImage.setAttribute('visibility','visible');avatarImage.setAttribute('href',frames[lastDirection][lastFrame]);avatar.dataset.art='premium';
      if(mode==='loading'&&route.length)start();else setMode(mode,mode==='idle'?'입구에서 대기 중':undefined);
      return true;
    }).catch(()=>{artFailed=true;panel.setAttribute('aria-busy','false');portraitButton.disabled=true;avatar.dataset.art='unavailable';setMode('error','캐릭터 원화를 불러오지 못했어요. 지도와 경로는 계속 이용할 수 있습니다.');return false;});
    return {select,setRoute,ready,get state(){return {mode,travel,total,forward,artReady,artFailed,direction:lastDirection,frame:lastFrame,position:[Number(avatar.dataset.x),Number(avatar.dataset.y)]}}};
  }
  return {create};
})();
