/* Dados dos exercícios: cada entrada define o movimento, músculos, meta, carga e técnica. */
const plans = {
 A:{name:'Em casa',label:'Halteres e banco',day:'Segunda-feira',warm:'1 min de marcha rápida, rotações dos braços, mobilidade das ancas, agachamentos sem peso e flexões na parede (1 min cada).',ex:[
 ['Agachamento com halter','Quadríceps · glúteos','10–15 rep.','3 kg','Mantém o peito elevado, os joelhos na direcção dos pés e desce de forma controlada.'],
 ['Supino com halteres','Peito · tríceps · ombros','10–15 rep.','2 × 3 kg','Deita-te no banco estável, mantém os pés no chão e empurra os halteres sem movimentos bruscos.'],
 ['Remada unilateral no banco','Costas · bíceps','10–15 por braço','3 kg','Apoia-te no banco, puxa o cotovelo em direcção à anca e evita rodar o tronco.'],
 ['Peso morto romeno','Posterior das coxas · glúteos','10–15 rep.','2 × 3 kg','Leva a anca para trás, com joelhos ligeiramente flectidos e coluna neutra.'],
 ['Press de ombros','Ombros · tríceps','10–15 rep.','2 × 1 ou 3 kg','Senta-te no teu banco estável, mesmo sem encosto, mantém o tronco direito e evita arquear as costas ao elevar os pesos.'],
 ['Prancha abdominal','Abdómen · estabilidade','20–40 s','Peso corporal','Mantém ombros, ancas e tornozelos alinhados, sem deixar a bacia cair, e respira normalmente.']
 ]},
 B:{name:'Ao ar livre',label:'Peso corporal',day:'Quinta-feira',warm:'3 min de caminhada rápida e 2 min de mobilidade dos braços, pernas e ancas.',ex:[
 ['Agachamentos','Pernas · glúteos','15–20 rep.','Sem equipamento','Desce durante cerca de 3 segundos e sobe de forma controlada.'],
 ['Flexões de braços','Peito · ombros · tríceps','6–12 rep.','Sem equipamento','Começa com os joelhos apoiados, se necessário. Mantém o tronco alinhado.'],
 ['Afundos para trás','Quadríceps · glúteos','8–12 por perna','Sem equipamento','Dá um passo para trás e baixa o joelho de forma controlada.'],
 ['Elevação da bacia','Glúteos · posterior das coxas','12–15 rep.','Sem equipamento','Começa com os dois pés apoiados. Quando dominares a variante, experimenta uma perna.'],
 ['Elevação dos braços em W','Parte superior das costas · ombros','12–15 rep.','Sem equipamento','Deita-te de barriga para baixo, aproxima as omoplatas e eleva ligeiramente os braços.'],
 ['Dead bug','Abdómen · estabilidade','8–12 por lado','Sem equipamento','Estende um braço e a perna contrária, mantendo a lombar junto ao chão. Não é necessário tocar com o pé no chão.']
 ]}
};
const phases = [
 ['Adaptação','2 séries por exercício. Aprende a técnica e termina com cerca de 3 repetições em reserva.'],
 ['Desenvolvimento','3 séries por exercício. Aumenta as repetições gradualmente; deixa 2–3 em reserva.'],
 ['Hipertrofia','3 séries por exercício. Experimenta variantes mais exigentes quando dominares a técnica; deixa 1–3 repetições em reserva.'],
 ['Consolidação','3 séries por exercício. Melhora as repetições ou a resistência e compara o desempenho com a primeira semana.']
];
// Conserva os registos no próprio dispositivo, sem conta nem servidor.
const KEY='ritmo.v1'; // Mantém a chave para preservar o progresso das versões anteriores.
let state={sessions:{},week:1};
try { const stored=JSON.parse(localStorage.getItem(KEY)); if(valid(stored)) state=stored; } catch {}
let tab='inicio', kind='A', installPrompt=null, toastID, timer=null, intervalID;
const main=document.querySelector('#main');
const $=s=>document.querySelector(s);
const sessionKey=(week=state.week,k=kind)=>week+'-'+k;
const phase=w=>phases[Math.floor((w-1)/3)];
const setCount=w=>w<=3?2:3;
const completed=()=>Object.values(state.sessions).filter(s=>s.done).length;
const getSession=(w=state.week,k=kind)=>state.sessions[sessionKey(w,k)]||{sets:{},loads:{},done:false};
const ensure=()=>state.sessions[sessionKey()]??={sets:{},loads:{},done:false};
// Verifica o formato das cópias de segurança antes de aceitar dados externos.
function valid(data){
 if(!data||typeof data!=='object'||!Number.isInteger(data.week)||data.week<1||data.week>12||!data.sessions||typeof data.sessions!=='object'||Array.isArray(data.sessions)) return false;
 return Object.entries(data.sessions).every(([key,s])=>/^(?:[1-9]|1[0-2])-[AB]$/.test(key)&&s&&typeof s.done==='boolean'&&s.sets&&s.loads&&typeof s.sets==='object'&&typeof s.loads==='object'&&Object.entries(s.sets).every(([k,v])=>/^[0-5]-[0-2]$/.test(k)&&typeof v==='boolean')&&Object.entries(s.loads).every(([k,v])=>/^[0-5]$/.test(k)&&typeof v==='string'&&v.length<=80));
}
// Escreve alterações na memória persistente e informa em caso de falha.
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch{toast('Não foi possível guardar. Exporta uma cópia antes de fechar.');return false;}}
function esc(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function toast(message){$('#toast').textContent=message;clearTimeout(toastID);toastID=setTimeout(()=>$('#toast').textContent='',3500);}
function progress(value,total){return '<div class="progress" role="progressbar" aria-valuenow="'+value+'" aria-valuemax="'+total+'" aria-label="Progresso"><span style="width:'+Math.min(100,100*value/total)+'%"></span></div>';}
function nav(to){tab=to;render();window.scrollTo(0,0);main.focus({preventScroll:true});}
function openWorkout(w,k){state.week=w;kind=k;save();nav('treino');}
function nextWorkout(){for(let w=1;w<=12;w++)for(const k of ['A','B'])if(!getSession(w,k).done)return [w,k];return null;}
// Cada par de imagens ilustra as duas posições de referência do movimento.
const poseLabels={
 A:[['De pé, halter junto ao peito','Desce com a anca para trás'],['Halteres junto ao peito','Estende os braços acima do peito'],['Braço estendido para baixo','Cotovelo em direcção à anca'],['De pé, coluna neutra','Anca para trás, pesos perto das pernas'],['Halteres à altura dos ombros','Empurra acima da cabeça'],['Alinhamento de perfil','Mantém a posição e respira']],
 B:[['De pé, pés firmes','Desce com os joelhos alinhados'],['Braços estendidos, joelhos apoiados','Baixa o peito de forma controlada'],['De pé, pés firmes','Passo atrás e flexão dos joelhos'],['Pés apoiados, bacia no chão','Eleva a bacia e contrai os glúteos'],['De barriga para baixo, braços em W','Aproxima as omoplatas e eleva os braços'],['Braços e joelhos elevados','Estende braço e perna contrária']]
};
// Desenha as posições com recursos locais, sem depender de serviços externos.
function technique(k,i,large=false){
 const filename=k==='A'?'casa':'rua';
 // Os limites medidos de cada linha evitam cortar a cabeça, os pés ou equipamento.
 const bounds=k==='A'?[0,288,576,837,1112,1384,1536]:[0,293,542,835,1081,1300,1536];
 const top=bounds[i],height=bounds[i+1]-top;
 const y=100*top/(1536-height),scale=100*1536/height;
 const labels=poseLabels[k][i];
 return '<div class="technique '+(large?'large':'')+'">'+labels.map((label,j)=>'<figure><div class="pose" role="img" aria-label="'+esc(label)+'" style="--pose-x:'+(j*100)+'%;--pose-y:'+y+'%;--pose-scale:'+scale+'%;--pose-ratio:512 / '+height+';--pose-image:url(./exercicios/'+filename+'.png)"></div><figcaption><strong>'+(i===5&&k==='A'?(j?'Vista 2':'Vista 1'):(j?'Final':'Início'))+'</strong><span>'+label+'</span></figcaption></figure>').join('')+'</div>';
}
// Abre a técnica em tamanho maior e devolve o foco ao botão ao fechar.
function openTechnique(k,i){
 const dialog=$('#techniqueDialog');
 $('#techniqueTitle').textContent=plans[k].ex[i][0];
 $('#techniqueContent').innerHTML=technique(k,i,true)+'<p class="notice">'+plans[k].ex[i][4]+'</p><small>Imagens ilustrativas geradas por IA; usa as instruções de técnica como referência e respeita a tua amplitude confortável.</small>';
 if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');
}

// Gera os diferentes ecrãs com base no estado actual, incluindo o treino seguinte.
function render(){
 document.querySelectorAll('.tabs button').forEach(b=>b.dataset.tab===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 if(tab==='inicio')renderHome();else if(tab==='treino')renderWorkout();else if(tab==='progresso')renderProgress();else renderMore();
}
function renderHome(){
 const n=nextWorkout(),c=completed(),pct=Math.round(c/24*100),w=state.week;
 main.innerHTML='<section class="heading"><span class="eyebrow">Plano de força · 12 semanas</span><h1>O teu próximo<br>passo é mais forte.</h1><p class="muted">2 treinos por semana · 45 minutos</p></section>'+
 '<section class="hero card"><span class="eyebrow">'+(n?'PRÓXIMO TREINO · SEMANA '+n[0]:'PROGRAMA CONCLUÍDO')+'</span><h2>'+ (n?'Treino '+n[1]+'<br>'+plans[n[1]].name:'Parabéns!')+'</h2><p>'+ (n?plans[n[1]].label+' · 6 exercícios':'Completaste os 24 treinos.')+'</p><button class="primary wide" data-action="'+(n?'next':'progress')+'">'+(n?'Começar treino →':'Ver progresso')+'</button></section>'+
 '<section class="card"><div class="row"><div><small>Progresso geral</small><div class="metric">'+pct+'%</div></div><div><small>Treinos realizados</small><div class="metric">'+c+'<small>/24</small></div></div></div>'+progress(c,24)+'<button class="secondary wide" data-action="progress">Ver calendário</button></section>'+
 '<section class="stack"><div class="panel-title"><h2>Semana '+w+'</h2><span class="pill">'+phase(w)[0]+'</span></div><div class="grid">'+['A','B'].map(k=>'<button class="tile '+(getSession(w,k).done?'done':'')+'" data-open="'+w+'-'+k+'"><span class="pill '+(k==='B'?'out':'')+'">'+plans[k].day+'</span><strong>Treino '+k+' · '+plans[k].name+'</strong><small>'+(getSession(w,k).done?'✓ Concluído':plans[k].label)+'</small></button>').join('')+'</div><p class="muted">'+phase(w)[1]+'</p></section>';
}
function renderWorkout(){
 const w=state.week,p=plans[kind],s=getSession(),count=setCount(w);
 const doneCount=p.ex.reduce((sum,e,i)=>sum+Array.from({length:count},(_,j)=>s.sets[i+'-'+j]?1:0).reduce((a,b)=>a+b,0),0);
 main.innerHTML='<section class="heading"><span class="eyebrow">Treino '+kind+' · '+phase(w)[0]+'</span><h1>'+p.name+'</h1><p class="muted">'+p.day+' · 45 min · '+p.label+'</p></section>'+
 '<div class="week-control"><button class="secondary" data-action="prev" aria-label="Semana anterior" '+(w===1?'disabled':'')+'>‹</button><select id="week" class="week-select" aria-label="Semana">'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'" '+(i+1===w?'selected':'')+'>Semana '+(i+1)+'</option>').join('')+'</select><button class="secondary" data-action="forward" aria-label="Semana seguinte" '+(w===12?'disabled':'')+'>›</button></div>'+
 '<div class="grid">'+['A','B'].map(k=>'<button data-kind="'+k+'" class="tile '+(kind===k?'active':'')+'"><strong>'+k+' · '+plans[k].name+'</strong><small>'+plans[k].label+'</small></button>').join('')+'</div>'+
 '<section class="card"><div class="row"><h2>Progresso do treino</h2><strong>'+doneCount+'/'+(count*6)+'</strong></div>'+progress(doneCount,count*6)+'<small>'+count+' séries por exercício · descanso 60–90 s</small></section>'+
 '<section class="card"><div class="row"><h2>Aquecimento</h2><button class="secondary" data-time="300" data-label="Aquecimento">5 min</button></div><p class="muted">'+p.warm+'</p></section>'+
 p.ex.map((e,i)=>'<article class="card exercise"><div class="exercise-header"><span class="number">'+(i+1)+'</span><div><h3>'+e[0]+'</h3><small>'+e[1]+'</small></div><span class="pill">'+e[2]+'</span></div><div class="technique-button">'+technique(kind,i)+'<button class="secondary zoom-label" data-technique="'+kind+'-'+i+'" aria-label="Ampliar técnica de '+e[0]+'">Ampliar imagens ↗</button></div><p>'+e[4]+'</p><div class="load"><label>Registo de carga / repetições<input maxlength="80" data-load="'+i+'" placeholder="'+e[3]+'" value="'+esc(s.loads[i]||'')+'"></label></div><div class="sets">'+Array.from({length:count},(_,j)=>'<button class="set" data-set="'+i+'-'+j+'" aria-pressed="'+Boolean(s.sets[i+'-'+j])+'">'+(s.sets[i+'-'+j]?'✓ ':'')+'Série '+(j+1)+'</button>').join('')+'</div><div class="row"><small>'+e[3]+'</small><button class="secondary" data-time="60" data-label="Descanso">60 s ↻</button></div></article>').join('')+
 '<section class="card"><h2>Regresso à calma</h2><p class="muted">5 minutos de caminhada leve, respiração e mobilidade suave.</p><div class="row"><button class="secondary" data-time="90" data-label="Descanso">Descanso 90 s</button><button class="secondary" data-time="300" data-label="Regresso à calma">5 min</button></div><button class="'+(s.done?'secondary':'primary')+' wide" data-action="complete">'+(s.done?'✓ Concluído — reabrir treino':'Concluir treino')+'</button></section>'+
 '<p class="notice">Não precisas de treinar até à exaustão. Interrompe se sentires dor aguda, tonturas ou mal-estar. Não apresses os movimentos.</p>';
}
function renderProgress(){
 const c=completed();
 main.innerHTML='<section class="heading"><span class="eyebrow">O teu percurso</span><h1>Progresso</h1><p class="muted">24 sessões, um hábito de cada vez.</p></section><section class="card"><div class="row"><div><small>Concluídos</small><div class="metric">'+c+'/24</div></div><div><small>Semanas completas</small><div class="metric">'+Array.from({length:12},(_,i)=>getSession(i+1,'A').done&&getSession(i+1,'B').done).filter(Boolean).length+'/12</div></div></div>'+progress(c,24)+'</section>'+
 '<section class="card"><div class="week-row"><strong>Semana</strong><small>Casa</small><small>Exterior</small></div>'+Array.from({length:12},(_,i)=>{const w=i+1;return '<div class="week-row"><div><strong>Semana '+w+'</strong><span class="phase">'+phase(w)[0]+'</span></div>'+['A','B'].map(k=>'<button aria-label="Abrir treino '+k+' da semana '+w+(getSession(w,k).done?', concluído':'')+'" data-open="'+w+'-'+k+'" class="'+(getSession(w,k).done?'done':'')+'">'+(getSession(w,k).done?'✓':k)+'</button>').join('')+'</div>';}).join('')+'</section><section class="card"><h2>Fases do programa</h2>'+phases.map((p,i)=>'<div><small>Semanas '+(i*3+1)+'–'+(i*3+3)+'</small><h3>'+p[0]+'</h3><p class="muted">'+p[1]+'</p></div>').join('')+'</section>';
}
function renderMore(){
 main.innerHTML='<section class="heading"><span class="eyebrow">Informações e dados</span><h1>Mais</h1></section>'+
 '<section class="card"><h2>Instalar no telemóvel</h2><p class="muted">Android: no Chrome, usa Instalar aplicação ou Adicionar ao ecrã principal. iPhone: no Safari, abre Partilhar e escolhe Adicionar ao ecrã principal.</p><button class="primary wide" data-action="install">Instalar aplicação</button><small>Abre a aplicação online uma vez antes de treinar sem ligação.</small></section>'+
 '<section class="card"><h2>Os teus dados</h2><p class="muted">O progresso e as cargas ficam apenas neste dispositivo. Exporta uma cópia antes de limpar os dados do navegador ou mudar de telemóvel.</p><button class="secondary wide" data-action="export">Exportar cópia de segurança</button><label class="file-label">Importar cópia de segurança<input id="import" type="file" accept=".json,application/json"></label><button class="danger wide" data-action="reset">Apagar todos os registos</button></section>'+
 '<section class="card"><h2>Equipamento e segurança</h2><p>Banco estável, dois halteres de 1 kg, dois de 3 kg e dois de 20 kg.</p><p class="muted">Começa com cargas leves. Não passes directamente de 3 kg para 20 kg. Não uses os de 20 kg até dominares a técnica e a carga ser adequada. Se forem ajustáveis, aumenta em pequenos incrementos.</p><p class="muted">O treino no exterior é limitado para bíceps e costas. Descansa pelo menos 48 horas entre sessões. Mantém uma alimentação equilibrada e dorme o suficiente.</p><small>Referência: <a href="https://acsm.org/resistance-training-guidelines-update-2026/" target="_blank" rel="noopener">ACSM — Recomendações de treino de força</a>.</small></section>';
}
// Trata os cliques de forma centralizada, incluindo séries, navegação e cópias de segurança.
document.addEventListener('click',async event=>{
 const b=event.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.tab){nav(b.dataset.tab);return;}
 if(b.dataset.open){const [w,k]=b.dataset.open.split('-');openWorkout(Number(w),k);return;}
 if(b.dataset.technique){const [k,i]=b.dataset.technique.split('-');openTechnique(k,Number(i));return;}
 if(b.dataset.kind){kind=b.dataset.kind;render();return;}
 if(b.dataset.set){const s=ensure();s.sets[b.dataset.set]=!s.sets[b.dataset.set];save();render();const next=document.querySelector('[data-set="'+b.dataset.set+'"]');if(next)next.focus({preventScroll:true});return;}
 if(b.dataset.time){startTimer(Number(b.dataset.time),b.dataset.label);return;}
 switch(b.dataset.action){
 case 'next': {const n=nextWorkout();if(n)openWorkout(...n);break;}
 case 'progress':nav('progresso');break;
 case 'prev':state.week--;save();render();break;
 case 'forward':state.week++;save();render();break;
 case 'complete':{const s=ensure();if(!s.done&&Object.values(s.sets).filter(Boolean).length<setCount(state.week)*6&&!confirm('Ainda existem séries por assinalar. Queres concluir o treino mesmo assim?'))return;s.done=!s.done;save();toast(s.done?'Treino concluído!':'Treino reaberto.');render();break;}
 case 'install':if(installPrompt){await installPrompt.prompt();installPrompt=null;}else toast('Usa o menu do navegador para adicionar ao ecrã principal.');break;
 case 'export':{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ritmo-progresso.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);break;}
 case 'reset':if(confirm('Apagar definitivamente todo o progresso deste dispositivo?')){state={sessions:{},week:1};save();render();toast('Registos apagados.');}break;
 }
});
// Actualiza os campos sem reconstruir o ecrã enquanto estás a escrever.
document.addEventListener('input',event=>{const el=event.target;if(el.matches('[data-load]')){ensure().loads[el.dataset.load]=el.value;save();}});
document.addEventListener('change',async event=>{const el=event.target;if(el.id==='week'){state.week=Number(el.value);save();render();}if(el.id==='import'&&el.files[0]){try{if(el.files[0].size>100000)throw Error();const imported=JSON.parse(await el.files[0].text());if(!valid(imported))throw Error();if(confirm('Substituir todos os registos actuais pela cópia?')){state=imported;save();render();toast('Cópia importada.');}}catch{toast('Ficheiro inválido ou incompatível.');}finally{el.value='';}}});
// O temporizador usa a hora de fim, evitando atrasos após bloquear o ecrã.
function startTimer(seconds,label){clearInterval(intervalID);timer={end:Date.now()+seconds*1000,left:seconds*1000,paused:false,label,finished:false};$('#timer').hidden=false;$('#timerLabel').textContent=label;$('#timerPause').textContent='Pausar';$('#timerPause').disabled=false;tick();intervalID=setInterval(tick,250);}
function tick(){if(!timer)return;const ms=timer.paused?timer.left:Math.max(0,timer.end-Date.now());const sec=Math.ceil(ms/1000);$('#timerTime').textContent=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');if(sec===0&&!timer.finished){timer.finished=true;clearInterval(intervalID);$('#timerLabel').textContent='Tempo terminado';$('#timerPause').disabled=true;toast('Tempo terminado!');if(navigator.vibrate)navigator.vibrate([150,100,150]);}}
$('#timerPause').addEventListener('click',()=>{if(!timer||timer.finished)return;if(timer.paused){timer.end=Date.now()+timer.left;timer.paused=false;}else{timer.left=Math.max(0,timer.end-Date.now());timer.paused=true;}$('#timerPause').textContent=timer.paused?'Retomar':'Pausar';tick();});
$('#timerClose').addEventListener('click',()=>{clearInterval(intervalID);timer=null;$('#timer').hidden=true;});
// Regista o service worker e detecta quando a instalação nativa é disponibilizada.
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;});
function connection(){ $('#connection').textContent=navigator.onLine?'● Online':'● Offline';}
window.addEventListener('online',connection);window.addEventListener('offline',connection);
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>toast('A utilização offline não ficou disponível.'));
connection();render();
