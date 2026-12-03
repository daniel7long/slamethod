const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const slides=$$('.slide');let cur=0,t0=null;
// Wake the free-tier Langogo backend so the demo link responds quickly.
const warm=()=>fetch('https://langogo.onrender.com/',{mode:'no-cors',cache:'no-store'}).catch(()=>{});
warm();setInterval(warm,5*60*1000);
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
const state={ver:'a',caf:'0',dose:'min',measure:'ptr',task:'story',x:'lessons',y:'ptr'};
$$('.tabs button').forEach(b=>b.onclick=()=>{const g=b.parentNode.dataset.group;state[g]=b.dataset.v;[...b.parentNode.children].forEach(x=>x.classList.toggle('on',x===b));draw(g)});
const med=a=>{const s=[...a].sort((x,y)=>x-y),m=s.length>>1;return s.length%2?s[m]:(s[m-1]+s[m])/2};
const rank=a=>a.map(v=>a.filter(u=>u<v).length+(a.filter(u=>u===v).length+1)/2);
const pearson=(a,b)=>{const m=v=>v.reduce((s,x)=>s+x,0)/v.length,ma=m(a),mb=m(b);let n=0,p=0,q=0;a.forEach((x,i)=>{n+=(x-ma)*(b[i]-mb);p+=(x-ma)**2;q+=(b[i]-mb)**2});return n/Math.sqrt(p*q)};
// exact two-sided Wilcoxon signed-rank p and matched-pairs rank-biserial r
function wilcoxon(d){d=d.filter(x=>Math.abs(x)>1e-9);const r=rank(d.map(x=>+Math.abs(x).toFixed(6))),tot=r.reduce((a,b)=>a+b,0),plus=r.reduce((a,v,i)=>a+(d[i]>0?v:0),0),obs=Math.abs(plus-tot/2);let hit=0;const n=1<<d.length;
 for(let m=0;m<n;m++){let s=0;r.forEach((v,i)=>{if(m>>i&1)s+=v});if(Math.abs(s-tot/2)>=obs-1e-9)hit++}return{p:hit/n,r:(2*plus-tot)/tot}}
const NAME={ptr:'Phonation time ratio',ppm:'Silent pauses per minute',mpd:'Mean pause (s)',mlr:'Mean length of run (s)',dur:'Response length (s)',min:'Practice minutes',days:'Active days',lessons:'Lessons finished',retries:'Retries'};
const dg={ptr:2,ppm:1,mpd:2,mlr:2,dur:1};
const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}">${body}</svg>`;
const txt=(x,y,t,a='middle',extra='')=>`<text x="${x}" y="${y}" text-anchor="${a}" ${extra}>${t}</text>`;
const line=(x1,y1,x2,y2,c='#d6ded4',w=1,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
function scale(vals,a,b){let lo=Math.min(...vals),hi=Math.max(...vals),p=(hi-lo)*.1||1;lo-=p;hi+=p;const f=v=>a+(v-lo)/(hi-lo)*(b-a);f.ticks=[0,1,2,3,4].map(i=>lo+(hi-lo)*i/4);return f}
function dose(){const k=state.dose,max=Math.max(...LEARNERS.map(l=>l[k]),k==='min'?120:0);let s='';
 LEARNERS.forEach((l,i)=>{const y=22+i*60,w=l[k]/max*1200;s+=txt(75,y+28,l.id,'end')+`<rect x="95" y="${y}" width="${w}" height="40" rx="6" fill="${k==='min'&&l[k]>=120?'#e8681c':'#17734a'}"/>`+txt(105+w,y+28,l[k],'start')});
 if(k==='min'){const x=95+120/max*1200;s+=line(x,10,x,505,'#e8681c',3,'stroke-dasharray="8 6"')+txt(x-8,515,'target ≈ 120','end')}$('#dose').innerHTML=svg(1420,520,s)}
function slope(){const m=state.measure,L=LEARNERS.map(l=>({id:l.id,v:l[state.task][m]})).filter(l=>l.v[0]!=null&&l.v[1]!=null),y=scale(L.flatMap(l=>l.v),470,30),d=dg[m];let s='';
 y.ticks.forEach(t=>s+=line(90,y(t),960,y(t))+txt(78,y(t)+6,t.toFixed(d),'end'));
 L.forEach(l=>{const tip=`${l.id}: ${l.v[0].toFixed(d+1)} → ${l.v[1].toFixed(d+1)}`;s+=`<g data-tip="${tip}">`+line(260,y(l.v[0]),790,y(l.v[1]),'#9aaba1',3)+line(260,y(l.v[0]),790,y(l.v[1]),'transparent',16)+[0,1].map(i=>`<circle cx="${[260,790][i]}" cy="${y(l.v[i])}" r="7" fill="#17734a"/>`).join('')+'</g>'});
 const a=med(L.map(l=>l.v[0])),b=med(L.map(l=>l.v[1]));s+=line(260,y(a),790,y(b),'#e8681c',7)+txt(240,y(a)+6,a.toFixed(d),'end','style="fill:#e8681c;font-weight:700"')+txt(810,y(b)+6,b.toFixed(d),'start','style="fill:#e8681c;font-weight:700"')+txt(260,505,'T1 (before)')+txt(790,505,'T2 (after)');
 $('#slope').innerHTML=svg(1000,520,s);const diff=L.map(l=>l.v[1]-l.v[0]),w=wilcoxon(diff),up=diff.filter(x=>x>0).length;
 $('#stats').innerHTML=`${NAME[m]}<b>${a.toFixed(d)} → ${b.toFixed(d)}</b>Group medians<br><br>Up: ${up} learners<br>Down: ${diff.length-up} learners<br><br>Wilcoxon <i>p</i> = ${w.p.toFixed(3)}<br>Rank-biserial <i>r</i> = ${w.r.toFixed(2)}`}
const FORMULA=`<div class="formula"><strong>Phonation time ratio</strong><div class="eq">=<span class="frac"><span>Phonation time (speaking time)</span><span>Total performance time</span></span>× 100</div>
<p><strong>Phonation time:</strong> time producing sound, without silent pauses. Acoustic measure here, so “euh” counts as sound.</p>
<p><strong>Total time:</strong> first to last sound, including all pauses.</p><p>Charts show the proportion: 0.57 = 57%.</p></div>`;
function scatter(){const kx=state.x,ky=state.y,L=LEARNERS.filter(l=>l.both[ky][1]!=null),xs=L.map(l=>l[kx]),ys=L.map(l=>l.both[ky][1]-l.both[ky][0]),x=v=>110+v/(Math.max(...xs)*1.08)*860,y=scale([...ys,0],450,30),d=2;let s='';
 y.ticks.forEach(t=>s+=line(110,y(t),970,y(t))+txt(98,y(t)+6,t.toFixed(d).replace(/^-(?=0\.0+$)/,''),'end'));[0,1,2,3,4].forEach(i=>{const t=Math.round(Math.max(...xs)*i/4);s+=txt(x(t),478,t)});
 s+=line(110,y(0),970,y(0),'#17261f',2,'stroke-dasharray="6 5"')+txt(540,508,NAME[kx]);
 L.forEach((l,i)=>s+=`<circle data-tip="${l.id}: ${xs[i]} ${NAME[kx].toLowerCase()}, change ${ys[i].toFixed(d+1)}" cx="${x(xs[i])}" cy="${y(ys[i])}" r="12" fill="#17734a"/>`);
 $('#scatter').innerHTML=svg(1000,520,s);const r=pearson(rank(xs),rank(ys));
 const p={min:{ptr:.215,mlr:.180},days:{ptr:.398,mlr:.398},lessons:{ptr:.119,mlr:.071}}[kx][ky];
 const note={ptr:'Negative ρ: more practice went with a <i>lower</i> share of time speaking.',mlr:'Negative ρ: more practice went with <i>shorter</i> runs.'}[ky];
 $('#rho').innerHTML=(ky==='ptr'?FORMULA:'')+`Spearman correlation<b>ρ = ${r.toFixed(2)}</b><i>p</i> = ${p.toFixed(3)} (uncorrected)<br><br>${note}<br><br>Dashed line: no change.`}
function draw(g){if(g==='dose')dose();if(g==='measure'||g==='task')slope();if(g==='x'||g==='y')scatter();
 if(g==='caf')$$('.caf .panel').forEach((p,i)=>p.classList.toggle('on',i==state.caf));
 if(g==='ver'){const b=state.ver==='b';$('#story').src=`assets/story-${state.ver}.png`;$('#opq').textContent=b?'Préfères-tu passer tes vacances à la mer ou à la montagne ? Pourquoi ?':'Préfères-tu étudier seul(e) ou avec des amis ? Pourquoi ?';$('#ope').innerHTML=`<small>${b?'Do you prefer to spend your holidays at the sea or in the mountains? Why?':'Do you prefer to study alone or with friends? Why?'}</small>`}}
addEventListener('mousemove',e=>{const g=e.target.closest?.('[data-tip]'),t=$('#tip');t.hidden=!g;if(g){t.textContent=g.dataset.tip;t.style.left=e.clientX+14+'px';t.style.top=e.clientY+14+'px'}});
dose();slope();scatter();go((parseInt(location.hash.slice(1))||1)-1);
