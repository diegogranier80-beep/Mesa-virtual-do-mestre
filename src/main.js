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
  mapUrl: null,
  walls: store.get('mapWalls', []),
  lights: store.get('mapLights', []),
  tokens: store.get('mapTokens', [])
};
state.tokens=state.tokens.map(t=>({...t,type:t.type||'player',onMap:t.onMap??true,ac:t.ac??10,hp:t.hp??10,maxHP:t.maxHP??10}));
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
      <div class="panel map-tools map-toolbar"><div class="mode-switch"><button class="btn tool-active" id="editorMode">Editor de mapas</button><button class="btn" id="playerMode">Modo do jogador</button></div><span class="toolbar-sep"></span>
        <label class="btn btn-gold file-label">Carregar mapa<input id="mapUpload" type="file" accept="image/*" hidden /></label>
        <button class="btn" id="mapClear">Fechar mapa</button>
        <span class="toolbar-sep"></span>
        <button class="btn" id="zoomOut" title="Diminuir zoom">−</button>
        <input id="zoomValue" class="zoom-value" type="number" min="10" max="1000" step="1" value="100" aria-label="Zoom em porcentagem" />
        <span class="muted">%</span>
        <button class="btn" id="zoomIn" title="Aumentar zoom">+</button>
        <button class="btn" id="zoomStep10">+10</button><button class="btn" id="zoomStep50">+50</button>
        <button class="btn" id="zoomReset">100%</button>
        <label class="grid-control">Grade <input id="gridSize" type="number" min="0" max="1000" step="1" value="70" /><small>px por quadrado · 0 desativa</small></label>
        <label class="grid-control">Opacidade <input id="gridOpacity" type="range" min="0" max="100" value="35" /></label>
        <label class="grid-control">Cor <input id="gridColor" type="color" value="#ffffff" /></label>
        <span class="toolbar-sep"></span>
        <button class="btn" id="wallTool" type="button">▱ Marcar parede</button>
        <button class="btn" id="lightTool" type="button">✦ Colocar luz</button>
        <label class="grid-control">Alcance da luz <input id="lightRadius" type="number" min="1" max="100" value="6" /> m</label>
        <label class="grid-control">Prévia <select id="visionMode"><option value="master">Mestre — mapa normal</option><option value="players">Jogadores — visão escura</option></select></label>
        <button class="btn" id="clearWalls" type="button">Limpar paredes</button>
        <button class="btn" id="clearLights" type="button">Limpar luzes</button>
        <button class="btn" id="rulerTool" type="button" title="Medir distâncias no mapa">⌁ Régua</button><button class="btn" id="clearRuler" type="button">Limpar medição</button>
      </div>
      <div class="map-workspace" id="mapWorkspace"><aside class="asset-sidebar" id="textureSidebar"><div class="asset-head"><div><small>BIBLIOTECA</small><b>Texturas</b></div><label class="btn btn-gold asset-import">＋ Importar<input id="textureUpload" type="file" accept="image/*" multiple hidden></label></div><div class="asset-categories" id="textureCategories"></div><div class="texture-grid" id="textureGrid"></div><p class="asset-hint">Selecione uma textura para visualizar. A aplicação sobre o mapa será definida na próxima etapa do editor.</p></aside><aside class="asset-sidebar token-sidebar" id="tokenSidebar" hidden><div class="asset-head"><div><small>PERSONAGENS E CRIATURAS</small><b>Gerenciar Tokens</b></div></div><div class="token-tabs"><button class="asset-category selected" data-token-tab="players">Jogadores</button><button class="asset-category" data-token-tab="npcs">NPCs</button><button class="asset-category" data-token-tab="create">＋ Criar Tokens</button></div><section id="tokenListPanel"><div id="playerTokenList" class="player-token-list"></div></section><section id="tokenCreatePanel" hidden><form id="tokenForm" class="token-create-form"><label>Nome<input id="tokenName" maxlength="40" placeholder="Nome do personagem ou criatura" required></label><label>Tipo<select id="tokenType"><option value="player">Jogador</option><option value="npc">NPC / Criatura</option></select></label><div class="token-stat-inputs"><label>CA<input id="tokenAC" type="number" min="0" max="99" value="10"></label><label>PV atuais<input id="tokenHP" type="number" min="0" max="9999" value="10"></label><label>PV máximos<input id="tokenMaxHP" type="number" min="1" max="9999" value="10"></label></div><button class="btn btn-gold" type="submit">Criar Token</button></form></section><p class="asset-hint">Somente Tokens colocados no mapa exibem as barras de CA e PV. Esta versão ainda é local; fichas e permissões online serão integradas depois.</p></aside><div class="map-stage" id="mapStage" tabindex="0" aria-label="Área do mapa; arraste com botão direito ou botão do meio para mover">
        <div class="map-world" id="mapWorld"><div class="map-empty"><span>▧</span><b>Nenhum mapa carregado</b><small>Selecione uma imagem do seu dispositivo.</small></div></div>
      </div></div>
      <p class="tiny muted">Zoom de 10% a 1000%, com ajustes de 10%, 50% ou valor manual. Arraste com o botão direito/do meio para mover o mapa. A grade pode ser redimensionada livremente; valores maiores criam menos quadrados. Os controles de câmera estão preparados para sincronização com jogadores quando a transmissão online for implementada.</p>
    </section>

    <section class="view" id="notas">
      <div class="eyebrow">SEGREDOS E REGISTROS</div><h1>Notas do Mestre</h1><p class="muted">Anotações salvas automaticamente neste navegador.</p>
      <div class="panel notes-panel"><div class="notes-head"><b>Diário da campanha</b><span id="saveStatus">Salvo localmente</span></div><textarea id="notes" placeholder="Escreva aqui pistas, NPCs, segredos, acontecimentos e ideias para a próxima sessão..."></textarea></div>
    </section>
  </section>
</main>
<footer> MESA VIRTUAL DO MESTRE <span>•</span> PROJETO EM DESENVOLVIMENTO </footer>`;

const textureCategories=['Todas','Chão','Paredes','Portas','Objetos','Decoração','Iluminação','Natureza','Outros'];
const builtInTextures=[
['Pedra antiga','Chão','stone'],['Lajes de mármore','Chão','marble'],['Tábuas de madeira','Chão','wood'],['Terra batida','Chão','earth'],
['Tijolos','Paredes','brick'],['Pedra escura','Paredes','darkstone'],['Porta de madeira','Portas','door'],['Portão de ferro','Portas','iron'],
['Barril','Objetos','barrel'],['Mesa','Objetos','table'],['Tapete','Decoração','rug'],['Cristal mágico','Iluminação','crystal'],
['Grama','Natureza','grass'],['Areia','Natureza','sand'],['Água','Natureza','water'],['Textura personalizada','Outros','custom']];
let activeTextureCategory='Todas',selectedTexture=null,customTextures=[],mapMode='editor',selectedToken=null,activeTokenTab='players';
function renderTextures(){
 const all=builtInTextures.map((t,i)=>({id:'builtin-'+i,name:t[0],category:t[1],kind:t[2]})).concat(customTextures);
 $('#textureCategories').innerHTML=textureCategories.map(c=>'<button class="asset-category '+(c===activeTextureCategory?'selected':'')+'" data-texture-category="'+c+'">'+c+'</button>').join('');
 $('#textureCategories').querySelectorAll('[data-texture-category]').forEach(b=>b.onclick=()=>{activeTextureCategory=b.dataset.textureCategory;renderTextures();});
 const shown=all.filter(t=>activeTextureCategory==='Todas'||t.category===activeTextureCategory);
 $('#textureGrid').innerHTML=shown.map(t=>'<button class="texture-card '+(selectedTexture===t.id?'selected':'')+'" data-texture-id="'+t.id+'"><span class="texture-thumb texture-'+(t.kind||'custom')+'" '+(t.url?'style="background-image:url('+t.url+')"':'')+'></span><span>'+escapeHtml(t.name)+'</span></button>').join('');
 $('#textureGrid').querySelectorAll('[data-texture-id]').forEach(b=>b.onclick=()=>{selectedTexture=b.dataset.textureId;renderTextures();});
}
function setMapMode(mode){
 mapMode=mode;$('#editorMode').classList.toggle('tool-active',mode==='editor');$('#playerMode').classList.toggle('tool-active',mode==='player');
 $('#textureSidebar').hidden=mode!=='editor';$('#tokenSidebar').hidden=mode!=='player';renderTokenLists();renderVision();
}
$('#editorMode').onclick=()=>setMapMode('editor');$('#playerMode').onclick=()=>setMapMode('player');
$('#textureUpload').onchange=e=>{Array.from(e.target.files||[]).forEach(file=>{if(file.type.startsWith('image/'))customTextures.push({id:'custom-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name:file.name.replace(/\.[^.]+$/,''),category:'Outros',kind:'custom',url:URL.createObjectURL(file)});});activeTextureCategory='Outros';renderTextures();e.target.value='';};
document.querySelectorAll('[data-token-tab]').forEach(b=>b.onclick=()=>{activeTokenTab=b.dataset.tokenTab;renderTokenLists();});
$('#tokenForm').onsubmit=e=>{e.preventDefault();const name=$('#tokenName').value.trim();if(!name)return;const maxHP=Math.max(1,Number($('#tokenMaxHP').value)||1);const hp=Math.min(maxHP,Math.max(0,Number($('#tokenHP').value)||0));state.tokens.push({id:'token-'+Date.now(),name,type:$('#tokenType').value,ac:Math.max(0,Number($('#tokenAC').value)||0),hp,maxHP,x:120+state.tokens.length*24,y:120+state.tokens.length*24,stealth:false,onMap:false});store.set('mapTokens',state.tokens);$('#tokenName').value='';activeTokenTab='players';renderTokenLists();renderMapTokens();};
function renderTokenLists(){
 document.querySelectorAll('[data-token-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tokenTab===activeTokenTab));
 $('#tokenListPanel').hidden=activeTokenTab==='create';$('#tokenCreatePanel').hidden=activeTokenTab!=='create';
 const list=state.tokens.filter(t=>(t.type||'player')===(activeTokenTab==='npcs'?'npc':'player'));
 $('#playerTokenList').innerHTML=list.length?list.map(t=>'<div class="token-list-row"><button class="player-token '+(selectedToken===t.id?'selected':'')+'" data-token-select="'+t.id+'"><span class="token-avatar">'+escapeHtml(t.name.slice(0,1).toUpperCase())+'</span><span>'+escapeHtml(t.name)+'</span></button><button class="btn token-map-toggle" data-token-map="'+t.id+'">'+(t.onMap?'Retirar':'Colocar no mapa')+'</button></div>').join(''):'<p class="empty-line">Nenhum Token nesta categoria.</p>';
 $('#playerTokenList').querySelectorAll('[data-token-select]').forEach(b=>b.onclick=()=>{selectedToken=b.dataset.tokenSelect;renderTokenLists();});
 $('#playerTokenList').querySelectorAll('[data-token-map]').forEach(b=>b.onclick=()=>{const t=state.tokens.find(x=>x.id===b.dataset.tokenMap);if(t){t.onMap=!t.onMap;store.set('mapTokens',state.tokens);renderTokenLists();renderMapTokens();}});
}
function renderMapTokens(){
 const layer=$('#tokenLayer');if(!layer)return;layer.innerHTML='';
 state.tokens.filter(t=>t.onMap&&!t.stealth).forEach(t=>{
  const wrap=document.createElement('div');wrap.className='map-token-wrap';wrap.style.left=t.x+'px';wrap.style.top=t.y+'px';
  const b=document.createElement('button');b.className='map-token'+(selectedToken===t.id?' selected':'');b.textContent=t.name.slice(0,1).toUpperCase();b.title=t.name;
  const stats=document.createElement('div');stats.className='token-map-stats';
  const acBlock=document.createElement('div');acBlock.className='token-stat-line';const acLabel=document.createElement('small');acLabel.textContent='CA '+(t.ac??10);const acTrack=document.createElement('div');acTrack.className='token-hp-track token-ac-track';const acFill=document.createElement('i');acFill.style.width=Math.min(100,Math.max(0,(Number(t.ac)||0)/30*100))+'%';acTrack.append(acFill);acBlock.append(acLabel,acTrack);
  const hpBlock=document.createElement('div');hpBlock.className='token-stat-line';const max=Math.max(1,Number(t.maxHP)||1),current=Math.max(0,Number(t.hp)||0);const hpLabel=document.createElement('small');hpLabel.textContent='PV '+current+'/'+max;const hp=document.createElement('div');hp.className='token-hp-track';const fill=document.createElement('i');fill.style.width=Math.min(100,current/max*100)+'%';hp.append(fill);hpBlock.append(hpLabel,hp);
  stats.append(acBlock,hpBlock);wrap.append(b,stats);
  b.addEventListener('pointerdown',e=>{if(mapMode!=='player')return;e.stopPropagation();selectedToken=t.id;const start=mapPoint(e),origin={x:t.x,y:t.y};b.setPointerCapture(e.pointerId);const move=ev=>{const p=mapPoint(ev);t.x=Math.max(0,origin.x+p.x-start.x);t.y=Math.max(0,origin.y+p.y-start.y);wrap.style.left=t.x+'px';wrap.style.top=t.y+'px';};const end=()=>{b.removeEventListener('pointermove',move);store.set('mapTokens',state.tokens);renderTokenLists();};b.addEventListener('pointermove',move);b.addEventListener('pointerup',end,{once:true});});
  layer.appendChild(wrap);
 });
}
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
  $('#mapWorld').innerHTML=`<img class="map-image" src="${state.mapUrl}" alt="Mapa carregado" /><canvas class="vision-canvas" id="visionCanvas" aria-hidden="true"></canvas><div class="token-layer" id="tokenLayer"></div>`;
  $('#mapWorld').querySelector('.map-image').addEventListener('load',()=>{setupVisionCanvas();applyMapTransform();});
  applyMapTransform();
};
$('#mapClear').onclick=()=>{if(state.mapUrl)URL.revokeObjectURL(state.mapUrl);state.mapUrl=null;rulerPoints=[];rulerPreview=null;rulerDrawing=false;$('#mapUpload').value='';$('#mapWorld').innerHTML='<div class="map-empty"><span>▧</span><b>Nenhum mapa carregado</b><small>Selecione uma imagem do seu dispositivo.</small></div>';zoom=100;panX=0;panY=0;applyMapTransform();};
let zoom=100,panX=0,panY=0,drag=null;
const stage=$('#mapStage'),world=$('#mapWorld'),zoomInput=$('#zoomValue');
function applyMapTransform(){
  world.style.transform=`translate(calc(-50% + ${panX}px),calc(-50% + ${panY}px)) scale(${zoom/100})`;
  world.style.setProperty('--grid-size',`${Math.max(1,Number($("#gridSize").value)||70)}px`);
  world.style.setProperty('--grid-opacity',Number($('#gridOpacity').value)/100);
  world.style.setProperty('--grid-color',$('#gridColor').value);
  world.classList.toggle('grid-on',Number($('#gridSize').value)>0);
  zoomInput.value=String(zoom);
}
function setZoom(v){zoom=Math.max(10,Math.min(1000,Math.round(Number(v)||100)));applyMapTransform();}
$('#zoomOut').onclick=()=>setZoom(zoom-10);$('#zoomIn').onclick=()=>setZoom(zoom+10);
$('#zoomStep10').onclick=()=>setZoom(zoom+10);$('#zoomStep50').onclick=()=>setZoom(zoom+50);
$('#zoomReset').onclick=()=>{panX=0;panY=0;setZoom(100);};
zoomInput.onchange=()=>setZoom(zoomInput.value);
['gridSize','gridOpacity','gridColor'].forEach(id=>$('#'+id).addEventListener('input',()=>{applyMapTransform();renderVision();}));
stage.addEventListener('wheel',e=>{e.preventDefault();setZoom(zoom+(e.deltaY<0?10:-10));},{passive:false});
stage.addEventListener('contextmenu',e=>e.preventDefault());

let mapTool='pan', wallStart=null, wallPreview=null;
let rulerPoints=[],rulerPreview=null,rulerStart=null,rulerDrawing=false;
const wallTool=$('#wallTool'),lightTool=$('#lightTool'),rulerTool=$('#rulerTool'),visionMode=$('#visionMode');
function setMapTool(tool){
  mapTool=mapTool===tool?'pan':tool;
  wallTool.classList.toggle('tool-active',mapTool==='wall');
  lightTool.classList.toggle('tool-active',mapTool==='light');
  rulerTool.classList.toggle('tool-active',mapTool==='ruler');
  stage.classList.toggle('wall-cursor',mapTool==='wall');
  stage.classList.toggle('light-cursor',mapTool==='light');
  stage.classList.toggle('ruler-cursor',mapTool==='ruler');
}
wallTool.onclick=()=>setMapTool('wall');
lightTool.onclick=()=>setMapTool('light');
rulerTool.onclick=()=>setMapTool('ruler');
$('#clearRuler').onclick=()=>{rulerPoints=[];rulerPreview=null;rulerStart=null;rulerDrawing=false;renderRuler();};
$('#clearWalls').onclick=()=>{state.walls=[];store.set('mapWalls',state.walls);renderVision();};
$('#clearLights').onclick=()=>{state.lights=[];store.set('mapLights',state.lights);renderVision();};
visionMode.onchange=renderVision;
$('#lightRadius').oninput=renderVision;
function setupVisionCanvas(){
  const img=$('#mapWorld .map-image'),canvas=$('#visionCanvas');
  if(!img||!canvas)return;
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;
  canvas.style.width=img.naturalWidth+'px';canvas.style.height=img.naturalHeight+'px';
  setupRulerOverlay();renderVision();renderMapTokens();
}
function setupRulerOverlay(){
 const img=$('#mapWorld .map-image');if(!img)return;
 let svg=$('#rulerOverlay');if(!svg){svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='rulerOverlay';svg.setAttribute('aria-hidden','true');$('#mapWorld').appendChild(svg);}
 svg.setAttribute('viewBox','0 0 '+img.naturalWidth+' '+img.naturalHeight);svg.setAttribute('width',img.naturalWidth);svg.setAttribute('height',img.naturalHeight);svg.style.width=img.naturalWidth+'px';svg.style.height=img.naturalHeight+'px';renderRuler();
}
function renderRuler(){
 const svg=$('#rulerOverlay');if(!svg)return;svg.innerHTML='';
 const ns='http://www.w3.org/2000/svg',points=rulerPoints.slice();if(rulerPreview&&rulerDrawing)points.push(rulerPreview);if(points.length<2)return;
 const cell=Math.max(1,Number($('#gridSize').value)||70),make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));svg.appendChild(el);return el;};
 let total=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dist=Math.hypot(b.x-a.x,b.y-a.y)/cell;total+=dist;
  make('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:'#f2d58e','stroke-width':Math.max(2,cell*.035),'stroke-linecap':'round'});
  [a,b].forEach(p=>make('circle',{cx:p.x,cy:p.y,r:Math.max(3,cell*.075),fill:'#f2d58e',stroke:'#21190e','stroke-width':Math.max(1,cell*.018)}));
  const label=make('text',{x:(a.x+b.x)/2,y:(a.y+b.y)/2-Math.max(8,cell*.12),fill:'#fff2c9','font-size':Math.max(12,cell*.17),'font-family':'Arial,sans-serif','font-weight':'700','text-anchor':'middle','paint-order':'stroke','stroke':'#17130f','stroke-width':Math.max(3,cell*.055),'stroke-linejoin':'round'});label.textContent=dist.toFixed(1)+' m';
 }
 if(points.length>1){const p=points[points.length-1];const label=make('text',{x:p.x+cell*.12,y:p.y+cell*.28,fill:'#f2d58e','font-size':Math.max(13,cell*.19),'font-family':'Arial,sans-serif','font-weight':'700','paint-order':'stroke','stroke':'#17130f','stroke-width':Math.max(3,cell*.06),'stroke-linejoin':'round'});label.textContent='Total: '+total.toFixed(1)+' m';}
}
function segmentHitsRect(x1,y1,x2,y2,r){
  let t0=0,t1=1,dx=x2-x1,dy=y2-y1;
  const p=[-dx,dx,-dy,dy],q=[x1-r.x,r.x+r.w-x1,y1-r.y,r.y+r.h-y1];
  for(let i=0;i<4;i++){
    if(Math.abs(p[i])<1e-9){if(q[i]<0)return false;}
    else{const t=q[i]/p[i];if(p[i]<0){if(t>t1)return false;t0=Math.max(t0,t);}else{if(t<t0)return false;t1=Math.min(t1,t);}}
  }
  return t0<=t1;
}
function renderVision(){
  const canvas=$('#visionCanvas'),img=$('#mapWorld .map-image');
  if(!canvas||!img||!img.naturalWidth)return;
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  ctx.clearRect(0,0,w,h);
  const playerView=visionMode.value==='players'||mapMode==='player';
  if(playerView){
    ctx.fillStyle='rgba(0,0,0,.76)';ctx.fillRect(0,0,w,h);
    const cell=Math.max(8,Number($('#gridSize').value)||70);
    const radius=Math.max(1,Math.min(100,Number($('#lightRadius').value)||6))*cell;
    ctx.globalCompositeOperation='destination-out';
    for(const light of state.lights){
      const minX=Math.max(0,Math.floor((light.x-radius)/cell)),maxX=Math.min(Math.ceil(w/cell),Math.ceil((light.x+radius)/cell));
      const minY=Math.max(0,Math.floor((light.y-radius)/cell)),maxY=Math.min(Math.ceil(h/cell),Math.ceil((light.y+radius)/cell));
      for(let gy=minY;gy<maxY;gy++)for(let gx=minX;gx<maxX;gx++){
        const x=gx*cell+cell/2,y=gy*cell+cell/2;
        if(Math.hypot(x-light.x,y-light.y)>radius)continue;
        if(state.walls.some(r=>segmentHitsRect(light.x,light.y,x,y,r)))continue;
        ctx.fillRect(gx*cell,gy*cell,cell,cell);
      }
    }
    ctx.globalCompositeOperation='source-over';
  } else {
    state.walls.forEach(r=>{ctx.fillStyle='rgba(180,55,55,.22)';ctx.strokeStyle='#e46a62';ctx.lineWidth=Math.max(2,w/700);ctx.fillRect(r.x,r.y,r.w,r.h);ctx.strokeRect(r.x,r.y,r.w,r.h);});
    state.lights.forEach(l=>{ctx.beginPath();ctx.arc(l.x,l.y,Math.max(5,w/180),0,Math.PI*2);ctx.fillStyle='#f2ce75';ctx.fill();ctx.strokeStyle='#5a3e16';ctx.lineWidth=2;ctx.stroke();});
    if(wallPreview){ctx.fillStyle='rgba(220,90,75,.2)';ctx.strokeStyle='#f08b7f';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.fillRect(wallPreview.x,wallPreview.y,wallPreview.w,wallPreview.h);ctx.strokeRect(wallPreview.x,wallPreview.y,wallPreview.w,wallPreview.h);ctx.setLineDash([]);}
  }
}
function mapPoint(e){
  const rect=world.getBoundingClientRect(),scale=zoom/100,img=$('#mapWorld .map-image');
  return {x:Math.max(0,Math.min(img.naturalWidth,(e.clientX-rect.left)/scale)),y:Math.max(0,Math.min(img.naturalHeight,(e.clientY-rect.top)/scale))};
}
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||!$('#mapWorld .map-image'))return;
  if(mapMode==='player'&&selectedToken){e.preventDefault();const p=mapPoint(e);const token=state.tokens.find(t=>t.id===selectedToken);if(token&&!token.stealth){token.x=p.x;token.y=p.y;store.set('mapTokens',state.tokens);renderMapTokens();}return;}
  if(mapTool==='pan')return;
  e.preventDefault();stage.setPointerCapture(e.pointerId);
  const p=mapPoint(e);
  if(mapTool==='wall'){wallStart=p;wallPreview={x:p.x,y:p.y,w:0,h:0};renderVision();}
  else if(mapTool==='light'){state.lights.push({x:p.x,y:p.y});store.set('mapLights',state.lights);renderVision();setMapTool('pan');}
  else if(mapTool==='ruler'){rulerStart=rulerPoints.length?rulerPoints[rulerPoints.length-1]:p;if(!rulerPoints.length)rulerPoints.push(p);rulerPreview=p;rulerDrawing=true;renderRuler();}
});
stage.addEventListener('pointermove',e=>{
  if(wallStart){const p=mapPoint(e),x=Math.min(wallStart.x,p.x),y=Math.min(wallStart.y,p.y);wallPreview={x,y,w:Math.abs(p.x-wallStart.x),h:Math.abs(p.y-wallStart.y)};renderVision();}
  if(rulerDrawing){rulerPreview=mapPoint(e);renderRuler();}
});
function finishWall(){
  if(!wallStart||!wallPreview)return;
  if(wallPreview.w>3&&wallPreview.h>3){state.walls.push({...wallPreview});store.set('mapWalls',state.walls);}
  wallStart=null;wallPreview=null;renderVision();
}
function finishRuler(e){if(!rulerDrawing)return;const p=mapPoint(e);if(!rulerPoints.length)rulerPoints.push(rulerStart||p);if(Math.hypot(p.x-rulerPoints[rulerPoints.length-1].x,p.y-rulerPoints[rulerPoints.length-1].y)>1)rulerPoints.push(p);rulerDrawing=false;rulerPreview=null;rulerStart=null;renderRuler();}
stage.addEventListener('pointerup',e=>{finishWall();finishRuler(e);});
stage.addEventListener('pointercancel',e=>{finishWall();finishRuler(e);});
stage.addEventListener('pointerdown',e=>{
  if(e.button!==1&&e.button!==2)return;
  drag={x:e.clientX,y:e.clientY,px:panX,py:panY};stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove',e=>{if(!drag)return;panX=drag.px+e.clientX-drag.x;panY=drag.py+e.clientY-drag.y;applyMapTransform();});
stage.addEventListener('pointerup',()=>drag=null);stage.addEventListener('pointercancel',()=>drag=null);
applyMapTransform();
renderTextures();renderTokenLists();
renderDice();renderHistory();renderInitiative();renderEncounters();
initExtras();
