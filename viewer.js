/* Interactive profile viewer and cached, lazily rendered 3D portraits. */
let activeViewer=null,thumbRenderer=null,thumbCanvas=null,thumbObserver=null;
let thumbQueue=[],thumbBusy=false;
const thumbCache=new Map();
function unmountViewer(){
  if(activeViewer){activeViewer.dispose();activeViewer=null;}
}
function mountViewer(ch){
  const canvas=document.getElementById('modelCanvas');
  if(!canvas)return;
  const stage=canvas.parentElement,controls=document.getElementById('modelControls');
  function fallback(){
    stage.classList.remove('viewer-ready');
    controls.hidden=true;
    document.getElementById('modelCaption').textContent='Illustration · 3D unavailable in this browser';
  }
  let renderer;
  try{renderer=Cybertron3D.create(canvas);}catch{renderer=null;}
  if(!renderer){fallback();return;}
  let yaw=.38,pitch=.13,distance=7.3,spin=false,frame=0,last=0,disposed=false;
  const pointers=new Map(),listeners=[];
  const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
  function listen(el,type,fn,opts){el.addEventListener(type,fn,opts);listeners.push(()=>el.removeEventListener(type,fn,opts));}
  function resize(){
    const r=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.75);
    const w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    draw();
  }
  function draw(){
    if(disposed)return;
    // Keep the whole model in frame on narrow screens.
    const aspect=canvas.width/Math.max(1,canvas.height);
    renderer.draw(yaw,pitch,distance*Math.max(1,.76/aspect),2.03,true);
  }
  function animate(t){
    frame=0;if(disposed)return;
    if(spin){if(last)yaw+=(Math.min(t-last,50)/1000)*.48;last=t;draw();frame=requestAnimationFrame(animate);}
  }
  function setSpin(on){
    spin=on;last=0;
    controls.querySelector('[data-view="spin"]').setAttribute('aria-pressed',String(on));
    if(frame)cancelAnimationFrame(frame);
    frame=on?requestAnimationFrame(animate):0;
  }
  function zoom(f){distance=limit(distance*f,4.8,12);draw();}
  function pinch(){
    const p=[...pointers.values()];
    return p.length<2?0:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
  }
  try{renderer.model(ch);}catch{renderer.dispose();fallback();return;}
  stage.classList.add('viewer-ready');
  listen(canvas,'pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.setPointerCapture(e.pointerId);
    if(spin)setSpin(false);
    stage.classList.add('dragging');
  });
  listen(canvas,'pointermove',e=>{
    const old=pointers.get(e.pointerId);if(!old)return;
    const before=pinch(),dx=e.clientX-old.x,dy=e.clientY-old.y;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(pointers.size>1){const after=pinch();if(before>0&&after>0)zoom(before/after);}
    else{yaw-=dx*.009;pitch=limit(pitch+dy*.007,-1.15,1.15);draw();}
  });
  function release(e){pointers.delete(e.pointerId);if(!pointers.size)stage.classList.remove('dragging');}
  listen(canvas,'pointerup',release);listen(canvas,'pointercancel',release);listen(canvas,'lostpointercapture',release);
  listen(canvas,'wheel',e=>{e.preventDefault();zoom(Math.exp(limit(e.deltaY,-120,120)*.0025));},{passive:false});
  listen(canvas,'keydown',e=>{
    const moves={ArrowLeft:()=>yaw-=.17,ArrowRight:()=>yaw+=.17,ArrowUp:()=>pitch=limit(pitch+.12,-1.15,1.15),ArrowDown:()=>pitch=limit(pitch-.12,-1.15,1.15),'+':()=>zoom(.9),'=':()=>zoom(.9),'-':()=>zoom(1.1)};
    if(moves[e.key]){e.preventDefault();if(spin)setSpin(false);moves[e.key]();draw();}
  });
  listen(controls,'click',e=>{
    const a=e.target.closest('[data-view]')?.dataset.view;if(!a)return;
    if(a==='in')zoom(.88);
    if(a==='out')zoom(1.14);
    if(a==='spin')setSpin(!spin);
    if(a==='reset'){setSpin(false);yaw=.38;pitch=.13;distance=7.3;draw();}
  });
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();setSpin(false);fallback();});
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
  if(observer)observer.observe(canvas);else listen(window,'resize',resize);
  activeViewer={dispose(){disposed=true;if(frame)cancelAnimationFrame(frame);observer?.disconnect();listeners.forEach(f=>f());renderer.dispose();}};
  resize();
}
function hydrateModels(){
  thumbObserver?.disconnect();
  const nodes=document.querySelectorAll('[data-model]');
  if(!nodes.length)return;
  if(!thumbObserver&&'IntersectionObserver' in window){
    thumbObserver=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting){thumbObserver.unobserve(e.target);queueThumb(e.target);}
    },{rootMargin:'180px'});
  }
  for(const node of nodes){if(thumbObserver)thumbObserver.observe(node);else queueThumb(node);}
}
function queueThumb(node){
  if(node.dataset.modelQueued)return;
  node.dataset.modelQueued='1';thumbQueue.push(node);
  if(!thumbBusy){thumbBusy=true;scheduleThumb();}
}
function scheduleThumb(){
  if('requestIdleCallback' in window)requestIdleCallback(processThumb,{timeout:800});
  else setTimeout(processThumb,16);
}
function processThumb(){
  const node=thumbQueue.shift();
  if(node?.isConnected){
    const ch=CHARACTERS.find(c=>c.id===node.dataset.model),kind=node.dataset.modelKind;
    const key=kind+':'+node.dataset.model;
    try{
      if(ch&&!thumbCache.has(key)){
        if(!thumbCanvas){thumbCanvas=document.createElement('canvas');thumbRenderer=Cybertron3D.create(thumbCanvas);}
        if(thumbRenderer){
          thumbCanvas.width=kind==='hero'?760:500;thumbCanvas.height=kind==='hero'?600:400;
          thumbRenderer.model(ch);
          thumbRenderer.draw(.35,.12,kind==='hero'?4.9:5.55,kind==='hero'?2.88:2.76,false);
          thumbCache.set(key,thumbCanvas.toDataURL('image/png'));
        }
      }
      const src=thumbCache.get(key);
      if(src){
        const img=new Image();img.className='model-thumb';img.alt='';img.setAttribute('aria-hidden','true');
        img.onload=()=>{if(node.isConnected){node.appendChild(img);node.classList.add('model-ready');}};
        img.src=src;
      }
    }catch{/* Keep the original illustration if WebGL is unavailable. */}
  }
  if(thumbQueue.length)scheduleThumb();else thumbBusy=false;
}
