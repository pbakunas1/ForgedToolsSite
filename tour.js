(()=>{
 const el=id=>document.getElementById(id),poster=document.querySelector('.scenery'),bar=document.querySelector('.status'),frame=el('flight');
 const tabs=[...document.querySelectorAll('[data-course]')];
 const visits=[el('one'),el('two')];
 let course='saltcairn';
 function close(){frame.replaceChildren();poster.hidden=false;bar.hidden=true}
 function choose(c){
  if(course===c)return;
  close();course=c;
  const v=c==='vermont';
  tabs.forEach(t=>t.setAttribute('aria-pressed',String(t.dataset.course===c)));
  el('land').src=asset(v?'bridge':'links');el('land').alt=v?'A red covered bridge at Vermont’s tenth golf hole':'The seventeenth green above the sea at Saltcairn';
  el('destination').textContent=v?'Vermont':'Saltcairn Golf Links';
  el('region').textContent=v?'Mountain valley  /  18 golf holes':'Coastal links  /  18 golf holes';
  el('line').textContent=v?'Start at the covered bridge on the tenth, then follow the river through the valley.':'Follow the cliff edge to Triangle, the seventeenth green.';
  el('launch').querySelector('span').textContent='Explore '+(v?'Vermont':'Saltcairn');
  el('detailTag').textContent=v?'Along the water':'Beyond the 18th';
  el('detailTitle').textContent=v?'Two approaches':'Inside the clubhouse';
  visits.forEach((btn,i)=>{
   btn.querySelector('img').src=asset((v?['nine','twelve']:['lounge','shop'])[i]);
   btn.querySelector('span').innerHTML=(v?['No. 9','No. 12']:['Fireside lounge','Pro shop'])[i]+' <b>'+(v?'Fly golf hole':'360°')+' ↗</b>'
  });
 }
 function asset(key){return 'assets/flyover/'+key+'.jpg'}
 function enter(hash=''){
  const f=document.createElement('iframe');f.title=(course==='vermont'?'Vermont':'Saltcairn')+' course tour';f.allowFullscreen=true;
  f.src='flyover/'+course+'/index.html'+hash;
  poster.hidden=true;bar.hidden=false;el('now').textContent=course==='vermont'?'Vermont':'Saltcairn';
  frame.replaceChildren(f);frame.scrollIntoView({block:'center',behavior:'instant'});f.focus({preventScroll:true});
 }
 tabs.forEach(t=>t.onclick=()=>{choose(t.dataset.course);history.replaceState(null,'','#'+course)});
 el('launch').onclick=()=>enter();el('closeTour').onclick=()=>{close();el('launch').focus()};
 el('expand').hidden=!document.fullscreenEnabled;el('expand').onclick=()=>frame.requestFullscreen().catch(()=>el('expand').hidden=true);
 visits.forEach((b,i)=>b.onclick=()=>enter((course==='vermont'?['#9','#12']:['#lounge','#shop'])[i]));
 if(location.hash==='#vermont')choose('vermont')
})();
