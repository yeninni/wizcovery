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
    const woods=['#edddbc','#e5d0aa','#e8d5b2','#f1e2c5'];for(let y=0;y<100;y+=10)for(let x=0;x<100;x+=10){poly([[x,y,0],[x+10,y,0],[x+10,y+10,0],[x,y+10,0]],woods[((x/10)*3+y/10)%4]);line([x,y,0],[x+10,y,0],'#d2b990');if((x+y)%30===0)line([x+2,y+4,0],[x+7,y+4,0],'#ddc49f');}
    poly([[0,0,0],[0,100,0],[0,100,65],[0,0,65]],'#e4ded8');poly([[0,0,0],[100,0,0],[100,0,65],[0,0,65]],'#383942');
    poly([[0,0,60],[100,0,60],[100,0,65],[0,0,65]],'#c9384b');poly([[0,0,60],[0,100,60],[0,100,65],[0,0,65]],'#f6f0e7');
    for(let i=2;i<100;i+=9){line([0,i,4],[0,i,58],'#d5cec6');line([i,0,4],[i,0,58],'#44434c');}
    // A pixel-letter sign on the wall, painted at native sprite resolution.
    const letters={K:['1001','1010','1100','1010','1001'],T:['11111','00100','00100','00100','00100'],W:['10101','10101','10101','11111','01010'],I:['111','010','010','010','111'],Z:['11111','00010','00100','01000','11111']};
    let sx=265,sy=61;for(const char of 'KT WIZ'){if(char===' '){sx+=4;sy+=2;continue;}const glyph=letters[char];ctx.fillStyle='#f7efdb';glyph.forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='1')ctx.fillRect(sx+x,sy+y,1,1)}));const advance=glyph[0].length+1;sx+=advance;sy+=Math.round(advance*.486);}
    const fixtureOrder=Object.keys(geometry).sort((a,b)=>{const u=geometry[a],v=geometry[b];return u[0]+u[1]+u[2]+u[3]-v[0]-v[1]-v[2]-v[3]});
    const ink = '#292630';
    const red = '#cc3347';
    const paper = '#fff7e8';
    function rect(x, y, width, height, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, width, height);
    }
    function sprite(px, py, rows, colors) {
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          const color = colors[row[x]];
          if (color) rect(px + x, py + y, 1, 1, color);
        }
      });
    }
    function shirt(px, py, color) {
      sprite(px - 6, py - 2, [
        '.....##.....', '...##++##...', '..#++##++#..', '.#+++++++#..',
        '#+++|||+++#.', '#++|||||++#.', '.##|===|##..', '..#|||||#...',
        '..#|||||#...', '..#|||||#...', '..#|||||#...', '..#######...'
      ], { '#': ink, '+': color, '|': color, '=': color === paper ? red : paper });
      rect(px - 3, py + 6, 1, 3, color === paper ? '#d9cebc' : '#75414c');
      rect(px + 1, py + 6, 1, 3, color === paper ? '#d9cebc' : '#75414c');
    }
    function plush(px, py, color, trim) {
      sprite(px - 5, py - 9, [
        '....##....', '...#r#....', '..######..', '.#++++++#.',
        '#++++++++#', '#+#++++#+#', '#r++rr++r#', '.#++++++#.',
        '.##++++##.', '...####...'
      ], { '#': ink, '+': color, r: trim });
    }
    function cap(px, py, color) {
      sprite(px - 6, py - 7, [
        '....####....', '..##++++##..', '.#++++++++#.',
        '.#+++==+++#.', '#++++++++++#', '#+++++######', '.#####......'
      ], { '#': ink, '+': color, '=': color === paper ? ink : paper });
    }
    function parcel(px, py, color) {
      rect(px - 4, py - 6, 8, 8, ink);
      rect(px - 3, py - 5, 6, 6, color);
      rect(px - 2, py - 4, 4, 1, paper);
      rect(px - 2, py - 2, 3, 2, paper);
    }
    function register(px, py) {
      rect(px - 5, py + 2, 12, 3, ink);
      rect(px - 4, py + 2, 10, 2, red);
      rect(px, py - 4, 2, 7, ink);
      rect(px - 5, py - 10, 12, 8, ink);
      rect(px - 4, py - 9, 10, 5, '#9ed3c4');
      rect(px - 3, py - 8, 7, 1, '#c7efe2');
    }
    for (const id of fixtureOrder) {
      const [x, y, w, d, h] = geometry[id];
      const outside = id === 'marking-service';
      const checkout = id === 'checkout' || id === 'selfcheckout';
      block(x, y, w, d, h, outside ? '#8dbdca' : checkout ? '#494854' : '#f2d7ac',
        outside ? '#4a829c' : checkout ? '#36313c' : '#d5b48d',
        outside ? '#356782' : checkout ? '#292630' : '#ad8d68');
      if (id === 'uniform' || id === 'lastseason') {
        const rail = id === 'uniform' ? red : ink;
        const mid = y + d / 2;
        line([x + 1, mid, h], [x + 1, mid, h + 28], ink);
        line([x + w - 1, mid, h], [x + w - 1, mid, h + 28], ink);
        line([x + 1, mid, h + 28], [x + w - 1, mid, h + 28], rail, 2);
        [paper, '#44424e', red, paper, '#44424e'].forEach((color, i) => {
          shirt(...xy(x + w * (i + 0.5) / 5, mid, h + 24), color);
        });
      } else if (id === 'uniform-round') {
        shirt(...xy(x + w / 2, y + d / 2, h + 21), paper);
      } else if (id === 'marking-sheet') {
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ['1', '16', '64', '27'].forEach((number, i) => {
          const [px, py] = xy(x + w * (i + 0.5) / 4, y + d / 2, h);
          rect(px - 7, py - 15, 14, 15, ink);
          rect(px - 6, py - 14, 12, 13, paper);
          rect(px - 6, py - 14, 12, 2, red);
          ctx.fillStyle = red;
          ctx.fillText(number, px, py - 3);
        });
      } else if (id === 'goods1') {
        ['#494854', paper, red].forEach((color, i) => cap(...xy(x + w / 2, y + 7 + i * 9, h), color));
      } else if (id === 'goods2') {
        ['#373440', paper, '#373440'].forEach((color, i) => plush(...xy(x + w / 2, y + 7 + i * 9, h), color, red));
      } else if (id === 'goods3') {
        [red, '#78a8b5', '#c8baa8', red].forEach((color, i) => parcel(...xy(x + w / 2, y + 5 + i * 8, h), color));
      } else if (checkout) {
        const positions = id === 'selfcheckout' ? [0.2, 0.5, 0.8] : [0.5];
        positions.forEach(fraction => register(...xy(x + w * fraction, y + d / 2, h)));
      } else if (id === 'collab') {
        plush(...xy(x + w * 0.28, y + d * 0.72, h), '#a8cc62', '#6b9d42');
        plush(...xy(x + w * 0.65, y + d * 0.74, h), '#f1aaba', red);
        cap(...xy(x + w * 0.32, y + d * 0.28, h), '#8eb9d1');
        cap(...xy(x + w * 0.72, y + d * 0.28, h), '#dfb15a');
      } else if (outside) {
        register(...xy(x + w * 0.25, y + d / 2, h));
        parcel(...xy(x + w * 0.75, y + d / 2, h), paper);
      }
    }
    const entrance=xy(50,95,0);ctx.fillStyle='#db5b68';ctx.fillRect(entrance[0]-13,entrance[1]-3,26,7);ctx.fillStyle='#f2b8b4';for(let x=entrance[0]-11;x<entrance[0]+12;x+=4)ctx.fillRect(x,entrance[1]-2,2,5);
    el('image',{href:canvas.toDataURL(),x:-30,y:30,width:850,height:500,class:'pixel-scene-image','aria-hidden':'true'});
    const path=el('polyline',{id:'path',points:'',class:'pixel-route','aria-hidden':'true'});
    // Transparent, keyboard-accessible hit areas retain all original zone actions.
    for (const id of fixtureOrder) {
      const [x, y, w, d, h] = geometry[id];
      const group = el('g', {class:'fixture pixel-fixture','data-zone':id,role:'button',tabindex:0,'aria-label':zones[id].title,'aria-pressed':'false'});
      const points = [[x,y,h],[x+w,y,h],[x+w,y+d,h],[x,y+d,h]].map(point => project(...point).join(',')).join(' ');
      el('polygon', {points,class:'top-face'}, group);
      const text = id.startsWith('goods') ? '굿즈 ' + id.slice(-1) :
        id === 'uniform-round' ? '유니폼' : id === 'marking-service' ? '외부 마킹' : zones[id].title;
      const lift = id === 'uniform' || id === 'lastseason' ? 40 : 31;
      const [px, py] = project(x + w / 2, y + d / 2, h + lift);
      const width = [...text].reduce((sum, char) => sum + (/[가-힣]/.test(char) ? 12 : 7), 12);
      el('rect', {x:px-width/2,y:py-12,width,height:17,rx:4,class:'pixel-zone-plaque','aria-hidden':'true'}, group);
      const label = el('text', {x:px,y:py,'text-anchor':'middle',class:'pixel-zone-label','aria-hidden':'true'}, group);
      label.textContent = text;
      group.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          group.dispatchEvent(new MouseEvent('click', {bubbles:true}));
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
