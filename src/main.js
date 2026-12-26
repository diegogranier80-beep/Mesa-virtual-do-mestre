import { initExtras } from './extras.js';
import './style.css';

const $ = (s, root=document) => root.querySelector(s);
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('mvm:'+key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { localStorage.setItem('mvm:'+key, JSON.stringify(value)); }
};
const state = {
  dice: store.get('dice', []),
  notes: store.get('notes', ''),
  initiative: store.get('initiative', []),
  encounters: store.get('encounters', []),
  history: store.get('history', []),
  mapUrl: null
};
const dieTypes = [4,6,8,10,12,20,100];
let selectedDie = 20;
let quantity = 1;

$('#app').innerHTML = `
<header class="topbar">
  <div class="brand"><span class="sigil">✦</span><div><strong>MESA VIRTUAL</strong><small>PAINEL DO MESTRE</small></div></div>
  <div class="session"><span class="live-dot"></span><span id="sessionStatus">Preparação</span><button class="btn btn-gold" id="sessionBtn">Iniciar sessão</button></div>
</header>
<main class="layout">
  <aside class="sidebar">
    <div class="side-label">SUA MESA</div>
    <button class="nav active" data-target="inicio">⌂ <span>Visão geral</span></button>
    <button class="nav" data-target="dados">⚄ <span>Rolagem de dados</span></button>
    <button class="nav" data-target="combate">⚔ <span>Combate e iniciativa</span></button>
    <button class="nav" data-target="mapa">▧ <span>Mapa da sessão</span></button>
    <button class="nav" data-target="notas">▤ <span>Notas do Mestre</span></button>
    <div class="side-label tools-label">FICHA ORIGINAL</div>
    <a class="nav legacy-link" href="/legacy/Ficha-DnD-original.html" target="_blank" rel="noopener">▣ <span>Abrir fichas D&D</span> ↗</a>
    <div class="side-foot">D&D 5ª edição · 2024<br><span>Ambiente local</span></div>
  </aside>
  <section class="content">
    <section class="view active" id="inicio">
      <div class="eyebrow">CENTRO DE COMANDO</div><h1>Sua aventura começa aqui.</h1>
      <p class="muted">Prepare os encontros, organize a iniciativa e mantenha as ferramentas da sessão à mão.</p>
      <div class="stats">
        <article class="stat"><span>PARTICIPANTES NA INICIATIVA</span><b id="statPlayers">0</b><small>Adicione personagens e criaturas</small></article>
        <article class="stat"><span>ENCONTROS PREPARADOS</span><b id="statEncounters">0</b><small>Encontros desta campanha</small></article>
        <article class="stat"><span>ROLAGENS REALIZADAS</span><b id="statRolls">0</b><small>Histórico neste dispositivo</small></article>
      </div>
      <div class="section-head"><div><div class="eyebrow">ATALHOS</div><h2>Ferramentas da mesa</h2></div></div>
      <div class="quick-grid">
        <button class="quick" data-go="dados"><span class="quick-icon">⚄</span><b>Rolar dados</b><small>Do d4 ao d100</small></button>
        <button class="quick" data-go="combate"><span class="quick-icon">⚔</span><b>Iniciativa</b><small>Ordem de combate</small></button>
        <button class="quick" data-go="mapa"><span class="quick-icon">▧</span><b>Mapa</b><small>Visualizar cenário</small></button>
        <button class="quick" data-go="notas"><span class="quick-icon">▤</span><b>Anotações</b><small>Seus registros</small></button>
      </div>
      <div class="notice"><b>Sobre esta versão</b><p>Este painel já funciona localmente no navegador. Para jogadores entrarem de outros dispositivos, compartilhar dados ao vivo e transmitir tela, ainda será necessário configurar o servidor online.</p></div>
    </section>

    <section class="view" id="dados">
      <div class="eyebrow">FERRAMENTAS</div><h1>Rolagem de dados</h1><p class="muted">Selecione o dado e a quantidade. Você pode combinar vários dados do mesmo tipo.</p>
      <div class="panel dice-panel"><div class="dice-select" id="diceSelect"></div>
        <div class="quantity"><button id="minus">−</button><strong id="qty">1</strong><button id="plus">+</button><span>quantidade de dados</span></div>
        <div class="roll-summary" id="rollSummary">1d20</div><button class="btn btn-gold roll-button" id="rollBtn">Rolar dados</button>
        <div class="result" id="diceResult"><span>—</span><small>O resultado aparecerá aqui</small></div>
      </div>
      <div class="panel"><div class="section-head"><h2>Histórico de rolagens</h2><button class="text-btn" id="clearHistory">Limpar</button></div><div id="historyList" class="history-list"></div></div>
    </section>

    <section class="view" id="combate">
      <div class="eyebrow">ENCONTROS</div><h1>Combate e iniciativa</h1><p class="muted">Organize a ordem dos turnos e acompanhe os participantes.</p>
      <div class="panel"><h2>Adicionar participante</h2><form id="initiativeForm" class="inline-form"><input id="participantName" placeholder="Nome do personagem ou criatura" required /><input id="participantInit" type="number" placeholder="Iniciativa" required /><button class="btn btn-gold">Adicionar</button></form><div id="initiativeList" class="initiative-list"></div><div class="actions"><button class="btn" id="sortInit">Ordenar por iniciativa</button><button class="btn btn-danger" id="clearInit">Limpar lista</button></div></div>
      <div class="panel"><h2>Encontros preparados</h2><form id="encounterForm" class="inline-form"><input id="encounterName" placeholder="Nome do encontro" required /><button class="btn btn-gold">Criar encontro</button></form><div id="encounterList" class="encounter-list"></div></div>
    </section>

    <section class="view" id="mapa">
      <div class="eyebrow">CENÁRIO</div><h1>Mapa da sessão</h1><p class="muted">Abra uma imagem de mapa do seu computador para visualizar durante a sessão.</p>
      <div class="panel map-tools"><label class="btn btn-gold file-label">Carregar mapa<input id="mapUpload" type="file" accept="image/*" hidden /></label><button class="btn" id="mapClear">Fechar mapa</button><span class="muted">PNG, JPG ou WEBP</span></div>
      <div class="map-stage" id="mapStage"><div class="map-empty"><span>▧</span><b>Nenhum mapa carregado</b><small>Selecione uma imagem do seu dispositivo.</small></div></div>
      <p class="tiny muted">Nesta versão o mapa é apenas visualizado localmente. Grade, tokens, fog of war e sincronização online serão adicionados nas próximas fases.</p>
    </section>

    <section class="view" id="notas">
      <div class="eyebrow">SEGREDOS E REGISTROS</div><h1>Notas do Mestre</h1><p class="muted">Anotações salvas automaticamente neste navegador.</p>
      <div class="panel notes-panel"><div class="notes-head"><b>Diário da campanha</b><span id="saveStatus">Salvo localmente</span></div><textarea id="notes" placeholder="Escreva aqui pistas, NPCs, segredos, acontecimentos e ideias para a próxima sessão..."></textarea></div>
    </section>
  </section>
</main>
<footer> MESA VIRTUAL DO MESTRE <span>•</span> PROJETO EM DESENVOLVIMENTO </footer>`;

function navigate(id) {
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));
  document.querySelectorAll('.nav[data-target]').forEach(v=>v.classList.toggle('active',v.dataset.target===id));
  document.querySelectorAll('.quick').forEach(v=>v.classList.toggle('active',v.dataset.go===id));
}
document.querySelectorAll('.nav[data-target]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.target)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.go)));
$('#sessionBtn').addEventListener('click',()=>{
  const active=$('#sessionStatus').textContent==='Em andamento';
  $('#sessionStatus').textContent=active?'Preparação':'Em andamento';
  $('#sessionBtn').textContent=active?'Iniciar sessão':'Encerrar sessão';
  $('.live-dot').classList.toggle('is-live',!active);
});
function renderDice() {
  $('#diceSelect').innerHTML=dieTypes.map(n=>`<button class="die ${n===selectedDie?'selected':''}" data-die="${n}">d${n}</button>`).join('');
  $('#diceSelect').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{selectedDie=Number(b.dataset.die);renderDice();}));
  $('#qty').textContent=quantity; $('#rollSummary').textContent=`${quantity}d${selectedDie}`;
}
$('#minus').onclick=()=>{quantity=Math.max(1,quantity-1);renderDice();};
$('#plus').onclick=()=>{quantity=Math.min(100,quantity+1);renderDice();};
function renderHistory(){
  $('#historyList').innerHTML=state.history.length?state.history.slice().reverse().map(h=>`<div class="history-item"><span>${h.expr}</span><b>${h.total}</b><small>${h.results.join(' · ')}</small></div>`).join(''):'<p class="empty-line">Nenhuma rolagem realizada.</p>';
  $('#statRolls').textContent=state.history.length;
}
$('#rollBtn').onclick=()=>{
  const results=Array.from({length:quantity},()=>Math.floor(Math.random()*selectedDie)+1);
  const total=results.reduce((a,b)=>a+b,0), expr=`${quantity}d${selectedDie}`;
  state.history.push({expr,total,results,time:Date.now()}); state.history=state.history.slice(-60);store.set('history',state.history);
  $('#diceResult').innerHTML=`<span>${total}</span><small>${expr} · ${results.join(' + ')}</small>`;renderHistory();
};
$('#clearHistory').onclick=()=>{state.history=[];store.set('history',[]);renderHistory();};
function renderInitiative(){
  $('#initiativeList').innerHTML=state.initiative.length?state.initiative.map((p,i)=>`<div class="init-row"><span class="init-order">${i+1}</span><b>${escapeHtml(p.name)}</b><span class="init-value">${p.value}</span><button class="remove" data-remove-init="${i}" aria-label="Remover">×</button></div>`).join(''):'<p class="empty-line">Adicione personagens e criaturas para montar a ordem.</p>';
  $('#initiativeList').querySelectorAll('[data-remove-init]').forEach(b=>b.onclick=()=>{state.initiative.splice(Number(b.dataset.removeInit),1);saveInit();});
  $('#statPlayers').textContent=state.initiative.length;
}
function saveInit(){store.set('initiative',state.initiative);renderInitiative();}
$('#initiativeForm').onsubmit=e=>{e.preventDefault();state.initiative.push({name:$('#participantName').value.trim(),value:Number($('#participantInit').value)});e.target.reset();saveInit();};
$('#sortInit').onclick=()=>{state.initiative.sort((a,b)=>b.value-a.value);saveInit();};
$('#clearInit').onclick=()=>{state.initiative=[];saveInit();};
function renderEncounters(){
  $('#encounterList').innerHTML=state.encounters.length?state.encounters.map((n,i)=>`<div class="encounter-row"><span>⚔</span><b>${escapeHtml(n)}</b><button class="remove" data-remove-enc="${i}">×</button></div>`).join(''):'<p class="empty-line">Nenhum encontro preparado.</p>';
  $('#encounterList').querySelectorAll('[data-remove-enc]').forEach(b=>b.onclick=()=>{state.encounters.splice(Number(b.dataset.removeEnc),1);saveEncounters();});
  $('#statEncounters').textContent=state.encounters.length;
}
function saveEncounters(){store.set('encounters',state.encounters);renderEncounters();}
$('#encounterForm').onsubmit=e=>{e.preventDefault();state.encounters.push($('#encounterName').value.trim());e.target.reset();saveEncounters();};
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
$('#notes').value=state.notes;
$('#notes').addEventListener('input',()=>{state.notes=$('#notes').value;store.set('notes',state.notes);$('#saveStatus').textContent='Salvando…';clearTimeout(window.noteTimer);window.noteTimer=setTimeout(()=>$('#saveStatus').textContent='Salvo localmente',350);});
$('#mapUpload').onchange=e=>{
  const f=e.target.files?.[0];if(!f)return;
  if(state.mapUrl)URL.revokeObjectURL(state.mapUrl);
  state.mapUrl=URL.createObjectURL(f);
  $('#mapStage').innerHTML=`<img class="map-image" src="${state.mapUrl}" alt="Mapa carregado" />`;
};
$('#mapClear').onclick=()=>{if(state.mapUrl)URL.revokeObjectURL(state.mapUrl);state.mapUrl=null;$('#mapUpload').value='';$('#mapStage').innerHTML='<div class="map-empty"><span>▧</span><b>Nenhum mapa carregado</b><small>Selecione uma imagem do seu dispositivo.</small></div>';};
renderDice();renderHistory();renderInitiative();renderEncounters();
initExtras();
