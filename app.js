const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const slides=$$('.slide');let cur=0,t0=null;
function fit(){const k=Math.min(innerWidth/1600,innerHeight/900);$('#stage').style.transform=`translate(-50%,-50%) scale(${k})`}
addEventListener('resize',fit);fit();
function go(i){cur=Math.max(0,Math.min(slides.length-1,i));slides.forEach((s,n)=>s.classList.toggle('on',n===cur));
 $('#count').textContent=`${cur+1} / ${slides.length}`;$('#progress').style.width=(cur+1)/slides.length*100+'%';history.replaceState(null,'','#'+(cur+1));$('#overview').hidden=true;$('#tip').hidden=true;tick()}
const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
function timer(){const el=$('#timer');el.hidden=!el.hidden;if(!el.hidden&&!t0)t0=Date.now();if(el.hidden)t0=null;tick()}
const mmss=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
function tick(){if(!t0)return;const s=(Date.now()-t0)/1000,due=slides.slice(0,cur+1).reduce((a,x)=>a+ +x.dataset.time,0);
 $('#timer').textContent=`${mmss(s)} / 10:00 · leave slide by ${mmss(due)}`;$('#timer').classList.toggle('late',s>due)}
setInterval(tick,500);
function overview(){const o=$('#overview');o.hidden=!o.hidden;o.innerHTML='';slides.forEach((s,i)=>{const b=document.createElement('button');b.textContent=`${i+1}. ${s.dataset.sec}: ${(s.querySelector('h2,h1').childNodes[0].textContent)}`;b.onclick=()=>go(i);o.append(b)})}
$('#prev').onclick=()=>go(cur-1);$('#next').onclick=()=>go(cur+1);$('#fs').onclick=full;$('#ov').onclick=overview;$('#tm').onclick=timer;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key;
 if((k===' '||k==='Enter')&&e.target.closest('button,a'))return;
 if(['ArrowRight','PageDown',' '].includes(k)){e.preventDefault();go(cur+1)}else if(['ArrowLeft','PageUp','Backspace'].includes(k)){e.preventDefault();go(cur-1)}
 else if(k==='Home')go(0);else if(k==='End')go(slides.length-1);else if(k==='f'||k==='F')full();else if(k==='o'||k==='O')overview();else if(k==='t'||k==='T')timer();else if(k==='Escape')$('#overview').hidden=true});
// mouse clicks should not trap the keyboard on a button
addEventListener('mouseup',e=>{const b=e.target.closest('button');if(b)setTimeout(()=>b.blur(),0)});
let sx=null;addEventListener('touchstart',e=>sx=e.touches[0].clientX);addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-sx;if(Math.abs(d)>60)go(cur+(d<0?1:-1))});
$$('.reveal,.flip').forEach(b=>b.onclick=()=>b.classList.toggle('on'));
$$('.step').forEach(b=>b.onclick=()=>{$$('.step').forEach(x=>x.classList.toggle('on',x===b));$$('.proc .panel').forEach((p,i)=>p.classList.toggle('on',i==b.dataset.i))});
$$('.tabs button').forEach(b=>b.onclick=()=>{[...b.parentNode.children].forEach(x=>x.classList.toggle('on',x===b));const v=b.dataset.v==='b';
 $('#story').src=`assets/story-${b.dataset.v}.png`;$('#opq').textContent=v?'Préfères-tu passer tes vacances à la mer ou à la montagne ? Pourquoi ?':'Préfères-tu étudier seul(e) ou avec des amis ? Pourquoi ?';
 $('#ope').innerHTML=`<small>${v?'Do you prefer to spend your holidays at the sea or in the mountains? Why?':'Do you prefer to study alone or with friends? Why?'}</small>`});
go((parseInt(location.hash.slice(1))||1)-1);
