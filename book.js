(() => {
  const samples = [...document.querySelectorAll('.pages figure')];
  const reader = document.createElement('dialog');
  reader.className = 'reader';
  reader.setAttribute('aria-label','Book samples');
  reader.innerHTML = '<div><button type="button" aria-label="Previous page">←</button><span aria-live="polite"></span><button type="button" aria-label="Next page">→</button><button type="button">Close</button></div><img alt="">';
  document.body.append(reader);
  const [prev,next,close] = reader.querySelectorAll('button');
  let page=0;
  function show(n) {
    page=(n+samples.length)%samples.length;
    const src=samples[page].querySelector('img');
    const image=reader.querySelector('img');
    image.src=src.src;
    image.alt=src.alt;
    reader.querySelector('span').textContent=samples[page].querySelector('strong').textContent+' · '+(page+1)+' / '+samples.length;
    if(!reader.open)reader.showModal();
  }
  samples.forEach((figure,n)=>{
    const btn=document.createElement('button');
    const img=figure.querySelector('img');
    btn.type='button';
    btn.setAttribute('aria-label','Enlarge '+img.alt);
    img.before(btn);
    btn.append(img);
    btn.onclick=()=>show(n);
  });
  prev.onclick=()=>show(page-1);
  next.onclick=()=>show(page+1);
  close.onclick=()=>reader.close();
  reader.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight')next.click();
    if(e.key==='ArrowLeft')prev.click();
  });
})();
