const $=s=>document.querySelector(s);const params=new URLSearchParams(location.search);const eligible=products.filter(p=>!p.name.includes('마킹')&&(p.storefront!==false||String(p.id)===params.get('product')));let selectedSlot='',selectedSlotKey='',state='choose',order=null;let product=eligible.find(p=>String(p.id)===params.get('product'))||eligible[0];
eligible.forEach(p=>{const o=new Option(p.name,p.id);$('#product').add(o)});$('#product').value=product.id;
function sizes(preferred){$('#size').replaceChildren();Object.keys(product.sizes).forEach(s=>$('#size').add(new Option(s+(product.sizes[s]===0?' (품절)':''),s)));if(preferred&&Object.hasOwn(product.sizes,preferred))$('#size').value=preferred;quantities()}
function quantities(){const previous=$('#quantity').value;$('#quantity').replaceChildren();let stock=product.sizes[$('#size').value];for(let n=1;n<=Math.min(stock,3);n++)$('#quantity').add(new Option(n+'개',n));if(previous&&Number(previous)<=Math.min(stock,3))$('#quantity').value=previous;$('#quantity').disabled=stock===0;$('#stock').textContent=stock?'픽업 가능 재고 '+stock+'개 1회 최대 3개':'선택 사이즈 품절 다른 사이즈나 상품을 골라 주세요';$('#stock').classList.toggle('out',stock===0);summary()}
function summary(){const qty=Number($('#quantity').value)||0;$('#summary-product').textContent=product.name;$('#summary-size').textContent=$('#size').value+' '+qty+'개';$('#summary-time').textContent=selectedSlot||'선택해 주세요';$('#total').textContent=(product.price*qty).toLocaleString('ko-KR')+'원';$('#review').disabled=!(qty&&selectedSlot&&slotValid()&&$('#agree').checked)}
function slotValid(){return WizSim.data.pickup.slots.some(s=>s.start===selectedSlotKey&&s.available)}
function renderSlots(){
 const target=$('#slots'),pastOpen=!!target.querySelector('.past-slots[open]');target.replaceChildren();
 if(!slotValid()){selectedSlot='';selectedSlotKey=''}
 const slots=WizSim.data.pickup.slots,available=document.createElement('div');available.className='available-slots';
 const past=document.createElement('details');past.className='past-slots';past.open=pastOpen;
 const pastSummary=document.createElement('summary');const grid=document.createElement('div');grid.className='past-slots-grid';past.append(pastSummary,grid);
 let hidden=0;
 for(const slot of slots){const b=document.createElement('button');b.type='button';b.disabled=!slot.available;const label=slot.start.slice(11,16)+'–'+slot.end.slice(11,16);b.textContent=label;b.setAttribute('aria-pressed',String(slot.start===selectedSlotKey));const small=document.createElement('small');small.textContent=slot.available?'잔여 '+slot.remaining+'자리':'접수 불가';b.append(small);b.onclick=()=>{if(!slot.available)return;selectedSlot=label;selectedSlotKey=slot.start;renderSlots();summary()};if(slot.available)available.append(b);else{grid.append(b);hidden++;}}
 if(available.childElementCount)target.append(available);else{const empty=document.createElement('p');empty.className='slots-empty';empty.textContent=WizSim.data.store.open?'오늘 선택 가능한 수령 시간이 없습니다.':'현재 매장은 영업 종료 상태입니다. 영업시간에 다시 확인해 주세요.';target.append(empty)}
 if(hidden){pastSummary.textContent='마감된 시간 '+hidden+'개 보기';target.append(past)}summary();
}
renderSlots();
function display(next){state=next;$('#choose').classList.toggle('hidden',next!=='choose');$('#review-screen').classList.toggle('hidden',next!=='review');$('#ticket').classList.toggle('hidden',!['preparing','ready','cancelled'].includes(next));$('#step1').classList.toggle('active',next==='choose');$('#step2').classList.toggle('active',next==='review');$('#step3').classList.toggle('active',['preparing','ready','cancelled'].includes(next))}
function details(target){target.replaceChildren();[['상품',order.name],['사이즈와 수량',order.size+' '+order.qty+'개'],['수령 날짜',order.date],['수령 시간',order.slot],['수령 장소','픽업 창구'],['상품 금액',order.total.toLocaleString('ko-KR')+'원']].forEach(([k,v])=>{const row=document.createElement('div');row.className='summary';for(const t of [k,v]){const span=document.createElement('span');span.textContent=t;row.append(span)}target.append(row)})}
$('#product').onchange=()=>{product=eligible.find(p=>p.id===Number($('#product').value));sizes()};$('#size').onchange=quantities;$('#quantity').onchange=summary;$('#agree').onchange=summary;
$('#review').onclick=()=>{if($('#review').disabled)return;order={name:product.name,size:$('#size').value,qty:Number($('#quantity').value),slot:selectedSlot,total:product.price*Number($('#quantity').value),date:WizSim.data.meta.simulation_time.slice(0,10),gameStart:WizSim.data.schedule.fictional_game_start};details($('#review-details'));display('review')};$('#back').onclick=()=>display('choose');
function showPickupCode(code) {
 const image = $('#pickup-qr-image');
 let imageSource = image.dataset.demoSrc;
 let pickupCode = 'WIZ-000000';
 if (typeof qrcode === 'function') {
  const qr = qrcode(1, 'M');
  qr.addData(code, 'Alphanumeric');
  qr.make();
  imageSource = qr.createDataURL(6);
  pickupCode = code;
 }
 $('#order-code').textContent = pickupCode;
 image.src = imageSource;
 $('#pickup-qr').hidden = false;
}
function hidePickupQr() {
 $('#pickup-qr').hidden = true;
 $('#pickup-qr-image').removeAttribute('src');
}
$('#confirm').onclick=()=>{if(state!=='review')return;if(!slotValid()||product.sizes[order.size]<order.qty){display('choose');quantities();renderSlots();const notice=document.createElement('p');notice.className='notice';notice.setAttribute('role','alert');notice.textContent='재고 또는 수령 가능 시간이 변경되었습니다. 시간과 수량을 다시 선택해 주세요.';$('#choose').prepend(notice);return;}details($('#ticket-details'));showPickupCode('WIZ-'+String(Math.floor(Math.random()*900000)+100000));$('#ready').classList.remove('hidden');$('#cancel').classList.remove('hidden');$('#restart').classList.add('hidden');$('#status').textContent='● 상품 준비 중';$('#ticket-title').textContent='상품 준비 중';$('#ticket-note').textContent='선택한 상품과 수령 시간을 확인해 주세요.';$('#reminder').classList.remove('hidden');$('#reminder').textContent=order.gameStart?'경기 1시간 전 알림 미리보기':'수령 시간 알림 미리보기';display('preparing')};
$('#ready').onclick=()=>{if(state!=='preparing')return;$('#status').textContent='● 픽업 준비 완료';$('#ticket-title').textContent='픽업 준비 완료';$('#ticket-note').textContent='선택한 수령 시간과 상품을 확인해 주세요.';$('#ready').classList.add('hidden');display('ready');WizUX.notification('ready',order)};$('#cancel').onclick=()=>{if(!['preparing','ready'].includes(state))return;$('#status').textContent='픽업 취소됨';$('#ticket-title').textContent='픽업 취소 완료';$('#ticket-note').textContent='다른 상품과 수령 시간을 선택할 수 있습니다.';$('#ready').classList.add('hidden');$('#cancel').classList.add('hidden');$('#restart').classList.remove('hidden');$('#reminder').classList.add('hidden');hidePickupQr();display('cancelled')};$('#reminder').onclick=()=>{if(order&&['preparing','ready'].includes(state))WizUX.notification('reminder',order)};$('#restart').onclick=()=>{order=null;$('#agree').checked=false;summary();display('choose')};sizes(params.get('size'));document.addEventListener('wiz:tick',()=>{if(state==='choose'){quantities();renderSlots()}});
