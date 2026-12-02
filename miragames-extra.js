/* MiraGames Offline Expansion · 17 additional, locally playable modes */
(() => {
  'use strict';
  const CATALOG = [
    ['reflex-stars','Reflexo das Estrelas','Toque somente quando o sinal acender.','⚡'],
    ['quick-math','Cálculo Relâmpago','Resolva desafios numéricos digitando a resposta.','∑'],
    ['word-weaver','Tecelão de Palavras','Desembaralhe palavras antes que o tempo da rodada acabe.','Aa'],
    ['symbol-hunt','Caça aos Símbolos','Encontre o símbolo pedido em uma matriz.','⌕'],
    ['rune-order','Ordem das Runas','Selecione as runas na ordem indicada.','⇧'],
    ['next-rune','Próxima Runa','Descubra qual símbolo completa o padrão.','◈'],
    ['labyrinth-path','Labirinto do Portal','Encontre a saída com controles direcionais.','⌖'],
    ['color-signal','Sinal Cromático','Identifique a cor solicitada, ignorando distrações.','◉'],
    ['star-catcher','Apanhador de Estrelas','Acompanhe a estrela que muda de posição.','✦'],
    ['safe-gates','Portais Seguros','Leia a pista e escolha a única passagem correta.','◇'],
    ['symbol-count','Contagem Arcana','Conte quantas vezes o símbolo-alvo aparece.','#'],
    ['memory-path','Trilha da Memória','Memorize uma rota e repita os pontos na ordem.','⌁'],
    ['word-chain','Corrente de Palavras','Digite uma palavra que comece com a letra indicada.','↗'],
    ['rune-cipher','Cifra das Runas','Decodifique um pequeno código numérico.','⌘'],
    ['mirror-pattern','Espelho Mágico','Escolha a sequência que é o reflexo exato.','⇋'],
    ['constellation','Constelação','Conecte os pontos na ordem crescente.','✧'],
    ['crystal-balance','Balança de Cristais','Compare dois cristais e escolha o mais pesado.','⚖']
  ].map(([id,title,description,icon])=>({id,title,description,icon}));
  const SYMBOLS=['✦','◈','✧','⬡','❖','☾','✿','⌘','❋','∞','♢','✺'];
  const COLORS=[{name:'violeta',hex:'#a78bfa'},{name:'ciano',hex:'#67d7e8'},{name:'rosa',hex:'#ed91d0'},{name:'dourado',hex:'#f2c879'}];
  const WORDS=['amizade','portal','kwami','energia','miraculous','estrela','aventura','criacao','coragem','misterio','harmonia','sorte'];
  const CHAINS={a:['amizade','aventura','azul'],c:['cristal','coragem','caminho'],e:['estrela','energia','equipe'],f:['flor','futuro','forca'],h:['harmonia','historia','horizonte'],m:['magia','memoria','misterio'],p:['portal','pessoa','poder'],s:['simbolo','sorte','segredo'],t:['tempo','trilha','tesouro']};
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const shuffle=a=>[...a].sort(()=>Math.random()-.5);
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let run=null;
  const info=id=>CATALOG.find(g=>g.id===id)||null;
  function init(id,root,callbacks={}){
    if(!info(id)||!root)return false;
    dispose();
    run={id,root,callbacks,score:0,round:1,total:5,task:null,locked:false,finished:false,timers:[],moveCount:0};
    next();return true;
  }
  function timer(fn,ms){const t=setTimeout(()=>{if(run&& !run.finished)fn();},ms);run.timers.push(t);return t;}
  function dispose(){if(run){run.timers.forEach(clearTimeout);run=null;}}
  function status(text){run?.callbacks.onStatus?.(text);}
  function score(n){if(!run)return;run.score=Math.max(0,run.score+n);run.callbacks.onScore?.(run.score);}
  function finish(message='Desafio concluído!'){
    if(!run||run.finished)return;run.finished=true;run.timers.forEach(clearTimeout);
    status(`${message} · resultado local, sem sincronização com o servidor.`);
    run.callbacks.onFinish?.(run.score);
  }
  function advance(good,message){
    if(!run||run.locked||run.finished)return;run.locked=true;
    if(good)score(100);
    status(`${good?'✓ Correto':'↻ Não foi dessa vez'} · ${message||''}`);
    timer(()=>{if(run.round>=run.total){finish(good?'Excelente desempenho!':'Fim do desafio');return;}run.round++;next();},550);
  }
  function formInput(label,placeholder='Sua resposta',type='text'){
    return `<form class="mgx-answer-form" data-mgx-form><label>${escape(label)}<input name="answer" type="${type}" autocomplete="off" inputmode="${type==='number'?'numeric':'text'}" placeholder="${escape(placeholder)}" required></label><button class="button-primary" type="submit">Confirmar ↗</button></form>`;
  }
  function choiceButtons(options){return `<div class="mgx-choice-grid">${options.map((o,i)=>`<button class="mgx-choice" type="button" data-mgx-action="answer" data-mgx-value="${escape(o.value)}">${o.label}</button>`).join('')}</div>`;}
  function next(){
    if(!run||run.finished)return;run.timers.forEach(clearTimeout);run.timers=[];run.locked=false;run.task={};const n=run.round;const id=run.id;const root=run.root;
    const heading=`<div class="mgx-round-head"><span>RODADA ${n} / ${run.total}</span><b>${escape(info(id).title)}</b></div>`;
    let body='';
    if(id==='reflex-stars'){
      run.task={ready:false,startedAt:0};body=`<div class="mgx-task"><h3>Espere o brilho aparecer</h3><p>Não toque antes do sinal.</p><button type="button" class="mgx-react-button" data-mgx-action="react" disabled>AGUARDE…</button></div>`;
      timer(()=>{if(!run)return;run.task.ready=true;run.task.startedAt=performance.now();const b=root.querySelector('[data-mgx-action="react"]');if(b){b.disabled=false;b.textContent='TOQUE AGORA ✦';b.classList.add('ready');}},900+Math.random()*1500);
    } else if(id==='quick-math'){
      const a=2+Math.floor(Math.random()*18),b=2+Math.floor(Math.random()*15),op=n%3===0?'×':n%3===1?'+':'−';const answer=op==='×'?a*b:op==='+'?a+b:a-b;
      run.task={answer};body=`<div class="mgx-task"><h3>Quanto é ${a} ${op} ${b}?</h3><p>Calcule sem usar uma calculadora.</p>${formInput('Resultado','Digite o número','number')}</div>`;
    } else if(id==='word-weaver'){
      const word=pick(WORDS),scrambled=shuffle([...word]).join('');run.task={answer:word};body=`<div class="mgx-task"><h3>Reorganize as letras</h3><div class="mgx-scramble">${scrambled.split('').map(ch=>`<i>${escape(ch.toUpperCase())}</i>`).join('')}</div>${formInput('Palavra correta','Digite a palavra')}</div>`;
    } else if(id==='symbol-hunt'){
      const target=pick(SYMBOLS);const values=shuffle([...Array.from({length:15},()=>pick(SYMBOLS)),target,target]);run.task={answer:target};body=`<div class="mgx-task"><h3>Encontre o símbolo ${target}</h3><p>Toque em uma das peças correspondentes.</p><div class="mgx-symbol-grid">${values.map(v=>`<button type="button" data-mgx-action="answer" data-mgx-value="${escape(v)}">${v}</button>`).join('')}</div></div>`;
    } else if(id==='rune-order'){
      const nums=shuffle([1,2,3,4,5]);run.task={order:[...nums].sort((a,b)=>a-b),step:0,values:nums};body=`<div class="mgx-task"><h3>Toque nas runas do menor para o maior</h3><div class="mgx-rune-grid">${nums.map(v=>`<button type="button" data-mgx-action="rune" data-mgx-value="${v}">${v}</button>`).join('')}</div><p id="mgx-hint">Próxima: 1</p></div>`;
    } else if(id==='next-rune'){
      const patterns=[[0,1,2,3],[2,4,6,8],[1,3,5,7],[0,2,0,2],[3,2,1,0]];const pat=pick(patterns);const answer=pat.at(-1);run.task={answer:SYMBOLS[answer],shown:pat.slice(0,3)};const shown=pat.slice(0,3).map(v=>SYMBOLS[v]).join(' ');const opts=shuffle([answer,Math.floor(Math.random()*12),Math.floor(Math.random()*12),Math.floor(Math.random()*12)]).filter((v,i,a)=>a.indexOf(v)===i).slice(0,4);while(opts.length<4)opts.push((opts.length+answer+2)%12);body=`<div class="mgx-task"><h3>Qual símbolo vem a seguir?</h3><div class="mgx-pattern">${shown} <b>?</b></div>${choiceButtons(opts.map(v=>({value:SYMBOLS[v],label:SYMBOLS[v]})))}</div>`;
    } else if(id==='labyrinth-path'){
      const walls=new Set([1,3,6,8,11,13,16,18]);run.task={pos:0,goal:24,walls,moves:0};body=mazeMarkup();
    } else if(id==='color-signal'){
      const target=pick(COLORS),distractors=shuffle(COLORS.filter(c=>c.name!==target.name));const options=shuffle([target,...distractors]);run.task={answer:target.name};body=`<div class="mgx-task"><h3>Toque na cor: <strong>${target.name.toUpperCase()}</strong></h3><div class="mgx-color-grid">${options.map(c=>`<button type="button" data-mgx-action="answer" data-mgx-value="${c.name}" style="--mgx-color:${c.hex}" aria-label="${c.name}"></button>`).join('')}</div></div>`;
    } else if(id==='star-catcher'){
      const pos=Math.floor(Math.random()*9);run.task={pos,hits:0};body=`<div class="mgx-task"><h3>Capture a estrela cinco vezes</h3><p>Ela muda de lugar a cada toque correto.</p><div class="mgx-star-grid">${Array.from({length:9},(_,i)=>`<button type="button" data-mgx-action="star" data-mgx-value="${i}">${i===pos?'✦':'·'}</button>`).join('')}</div><p id="mgx-hint">Estrelas: 0 / 5</p></div>`;
    } else if(id==='safe-gates'){
      const mode=Math.floor(Math.random()*3);const doors=mode===0?['✦✦','☾✦','✧✧']:mode===1?['☾✦','✦✦','✧☾']:['• •','• • •','✦ •'];const correct=mode===0?0:mode===1?0:1;run.task={answer:String(correct)};const prompt=mode===0?'A passagem segura tem duas estrelas.':mode===1?'A passagem correta tem uma estrela e uma lua.':'Escolha a passagem com exatamente três pontos.';body=`<div class="mgx-task"><h3>${prompt}</h3>${choiceButtons(doors.map((d,i)=>({value:String(i),label:`PORTAL ${i+1}<br><strong>${d}</strong>`})))}</div>`;
    } else if(id==='symbol-count'){
      const target=pick(SYMBOLS);const values=Array.from({length:25},()=>pick(SYMBOLS));const count=1+Math.floor(Math.random()*7);for(let i=0;i<count;i++)values[i]=target;run.task={answer:String(count)};body=`<div class="mgx-task"><h3>Quantas vezes aparece ${target}?</h3><div class="mgx-count-grid">${shuffle(values).map(v=>`<span>${v}</span>`).join('')}</div>${choiceButtons([1,2,3,4,5,6,7].map(v=>({value:String(v),label:String(v)})))}</div>`;
    } else if(id==='memory-path'){
      const route=Array.from({length:4},()=>Math.floor(Math.random()*9));run.task={route,step:0,showing:true};body=`<div class="mgx-task"><h3>Memorize a rota</h3><p id="mgx-hint">${route.map(v=>v+1).join(' → ')}</p><div class="mgx-path-grid">${Array.from({length:9},(_,i)=>`<button type="button" data-mgx-action="path" data-mgx-value="${i}" disabled>·</button>`).join('')}</div></div>`;timer(()=>{if(!run)return;run.task.showing=false;const hint=root.querySelector('#mgx-hint');if(hint)hint.textContent='Agora repita a rota.';root.querySelectorAll('[data-mgx-action="path"]').forEach(b=>b.disabled=false);},1500);
    } else if(id==='word-chain'){
      const letter=pick(Object.keys(CHAINS));const acceptable=CHAINS[letter];run.task={answers:acceptable,letter};body=`<div class="mgx-task"><h3>Digite uma palavra iniciada com <b>${letter.toUpperCase()}</b></h3><p>Exemplos aceitos: ${acceptable.join(', ')}.</p>${formInput('Sua palavra','Use um dos exemplos')}</div>`;
    } else if(id==='rune-cipher'){
      const vals=shuffle([1,2,3,4,5,6]);const code=vals.slice(0,3);const symbols=['◆','●','▲','■','☾','✦'];const answer=code.reduce((a,b)=>a+b,0);run.task={answer:String(answer),map:vals.slice(0,4).map((v,i)=>`${symbols[i]} = ${v}`)};body=`<div class="mgx-task"><h3>Decodifique e some</h3><p class="mgx-cipher-map">${run.task.map.join(' · ')}</p><div class="mgx-cipher-code">${code.map(v=>symbols[vals.indexOf(v)]).join(' ')}</div>${formInput('Soma dos três símbolos','Digite a soma','number')}</div>`;
    } else if(id==='mirror-pattern'){
      const seq=Array.from({length:4},()=>pick(SYMBOLS));const answer=[...seq].reverse().join('');const opts=shuffle([answer,seq.join(''),shuffle(seq).join(''),[...seq.slice(1),seq[0]].join('')]);run.task={answer};body=`<div class="mgx-task"><h3>Escolha o reflexo exato</h3><div class="mgx-pattern">${seq.join(' ')}</div>${choiceButtons(opts.map(v=>({value:v,label:v})))}</div>`;
    } else if(id==='constellation'){
      const route=shuffle([0,1,2,3,4,5,6,7,8]).slice(0,5).sort((a,b)=>a-b);run.task={route,step:0};body=`<div class="mgx-task"><h3>Conecte os pontos em ordem crescente</h3><div class="mgx-constellation">${Array.from({length:9},(_,i)=>`<button type="button" data-mgx-action="constellation" data-mgx-value="${i}">${i+1}</button>`).join('')}</div><p id="mgx-hint">Próximo ponto: ${route[0]+1}</p></div>`;
    } else if(id==='crystal-balance'){
      const a=1+Math.floor(Math.random()*9),b=1+Math.floor(Math.random()*9);run.task={answer:a>b?'A':b>a?'B':'igual'};body=`<div class="mgx-task"><h3>Qual cristal é mais pesado?</h3><div class="mgx-balance"><button type="button" data-mgx-action="answer" data-mgx-value="A"><span>◇</span><strong>CRISTAL A</strong><small>${a} unidades</small></button><button type="button" data-mgx-action="answer" data-mgx-value="B"><span>◇</span><strong>CRISTAL B</strong><small>${b} unidades</small></button></div>${a===b?'<button type="button" class="mgx-choice" data-mgx-action="answer" data-mgx-value="igual">Os dois têm o mesmo peso</button>':''}</div>`;
    }
    root.innerHTML=heading+body;
  }
  function mazeMarkup(){
    const g=run.task;const cells=Array.from({length:25},(_,i)=>{const wall=g.walls.has(i)&&i!==g.pos;return `<span class="mgx-maze-cell ${wall?'wall':''} ${i===g.pos?'player':''} ${i===g.goal?'goal':''}">${i===g.pos?'✦':i===g.goal?'◎':wall?'×':''}</span>`;}).join('');
    return `<div class="mgx-task"><h3>Leve a centelha até o portal</h3><div class="mgx-maze-grid">${cells}</div><div class="mgx-maze-controls"><button type="button" data-mgx-action="move" data-mgx-value="up">↑</button><div><button type="button" data-mgx-action="move" data-mgx-value="left">←</button><button type="button" data-mgx-action="move" data-mgx-value="down">↓</button><button type="button" data-mgx-action="move" data-mgx-value="right">→</button></div></div><p id="mgx-hint">Movimentos: ${g.moves}</p></div>`;
  }
  function handleClick(event){
    if(!run||run.finished)return false;const b=event.target.closest('[data-mgx-action]');if(!b)return false;
    const action=b.dataset.mgxAction,val=b.dataset.mgxValue;
    if(action==='restart'){init(run.id,run.root,run.callbacks);return true;}
    if(run.locked)return true;
    if(action==='answer'){const t=run.task;const good=String(val)===String(t.answer);advance(good,good?'Resposta aceita.':'Resposta incorreta.');return true;}
    if(action==='react'){
      if(!run.task.ready){advance(false,'Você tocou antes do sinal.');return true;}
      const ms=Math.max(0,Math.round(performance.now()-run.task.startedAt));score(ms<350?140:ms<650?110:80);status(`Reflexo registrado: ${ms} ms.`);run.locked=true;timer(()=>{if(run.round>=run.total)finish('Reflexos sincronizados!');else{run.round++;next();}},550);return true;
    }
    if(action==='rune'){
      const t=run.task;if(Number(val)!==t.order[t.step]){advance(false,'A sequência foi interrompida.');return true;}t.step++;b.disabled=true;b.classList.add('correct');const hint=run.root.querySelector('#mgx-hint');if(t.step<t.order.length){if(hint)hint.textContent=`Próxima: ${t.order[t.step]}`;}else advance(true,'Todas as runas estão na ordem correta.');return true;
    }
    if(action==='move'){
      const t=run.task;let r=Math.floor(t.pos/5),c=t.pos%5;if(val==='up')r--;if(val==='down')r++;if(val==='left')c--;if(val==='right')c++;const nextPos=r*5+c;
      if(r<0||r>4||c<0||c>4||t.walls.has(nextPos)){status('Caminho bloqueado. Tente outra direção.');return true;}t.pos=nextPos;t.moves++;run.root.innerHTML=run.root.innerHTML.replace(/<div class="mgx-maze-grid">[\s\S]*?<\/div>/,mazeMarkup().match(/<div class="mgx-maze-grid">[\s\S]*?<\/div>/)[0]);const hint=run.root.querySelector('#mgx-hint');if(hint)hint.textContent=`Movimentos: ${t.moves}`;if(t.pos===t.goal){score(Math.max(100,500-t.moves*15));finish('Portal alcançado!');}return true;
    }
    if(action==='star'){
      const t=run.task;if(Number(val)!==t.pos){status('Essa posição está vazia. Acompanhe o brilho.');return true;}t.hits++;if(t.hits>=5){advance(true,'Cinco estrelas capturadas.');return true;}t.pos=Math.floor(Math.random()*9);run.root.querySelectorAll('[data-mgx-action="star"]').forEach((x,i)=>x.textContent=i===t.pos?'✦':'·');const hint=run.root.querySelector('#mgx-hint');if(hint)hint.textContent=`Estrelas: ${t.hits} / 5`;return true;
    }
    if(action==='path'){
      const t=run.task;if(Number(val)!==t.route[t.step]){advance(false,'A rota foi esquecida.');return true;}t.step++;b.classList.add('correct');if(t.step===t.route.length)advance(true,'Rota memorizada corretamente.');return true;
    }
    if(action==='constellation'){
      const t=run.task;if(Number(val)!==t.route[t.step]){advance(false,'A ordem dos pontos foi quebrada.');return true;}t.step++;b.disabled=true;b.classList.add('correct');const hint=run.root.querySelector('#mgx-hint');if(t.step<t.route.length){if(hint)hint.textContent=`Próximo ponto: ${t.route[t.step]+1}`;}else advance(true,'Constelação completa.');return true;
    }
    return false;
  }
  function handleSubmit(event){if(!run||run.finished||!event.target.matches('[data-mgx-form]'))return false;event.preventDefault();if(run.locked)return true;const v=String(new FormData(event.target).get('answer')||'').trim().toLowerCase();const id=run.id;let good=false;
    if(id==='quick-math'||id==='rune-cipher')good=v===String(run.task.answer);
    else if(id==='word-weaver')good=v===String(run.task.answer);
    else if(id==='word-chain')good=/^[\p{L}]+$/u.test(v)&&v.startsWith(run.task.letter)&&run.task.answers.includes(v);
    advance(good,good?'Resposta aceita.':'Resposta incorreta ou fora das regras.');return true;
  }
  function enter(){return Boolean(run);}
  window.MiraGamesExtra={catalog:CATALOG,info,start:init,handleClick,handleSubmit,dispose,isActive:enter};
})();
