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
  mapObjects: store.get('mapObjects', []),
  placedMapObjects: store.get('placedMapObjects', []),
  editorMapImage: store.get('editorMapImage', null),
  walls: store.get('mapWalls', []),
  lights: store.get('mapLights', []),
  tokens: store.get('mapTokens', [])
};
state.tokens=state.tokens.map(t=>({...t,type:t.type||'player',onMap:t.onMap??true,ac:t.ac??10,hp:t.hp??10,maxHP:t.maxHP??10,stealth:t.stealth??true}));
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
    <button class="nav" data-target="criar-mapa">▧ <span>Criação de mapas</span></button>
    <button class="nav" data-target="mapa">◉ <span>Transmissão do mapa</span></button>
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
        <button class="quick" data-go="criar-mapa"><span class="quick-icon">▧</span><b>Criar mapa</b><small>Editor e biblioteca</small></button><button class="quick" data-go="mapa"><span class="quick-icon">◉</span><b>Transmissão</b><small>Mapa da sessão</small></button>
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

    <section class="view" id="criar-mapa">
      <div class="eyebrow">OFICINA DE CENÁRIOS</div><h1>Criação de mapas</h1><p class="muted">Editor independente da transmissão, com menu de ferramentas, categorias, biblioteca e área de trabalho.</p>
      <div class="map-editor-shell">
        <aside class="map-editor-menu"><div class="editor-menu-title">ESPAÇO DE TRABALHO</div><button class="editor-menu-item active" data-create-panel="mapa-editor">▧ <span>Editor do mapa</span></button><button class="editor-menu-item" data-create-panel="objetos-editor">▦ <span>Criador de objetos</span></button><div class="editor-menu-divider"></div><div class="editor-menu-title">CATEGORIAS</div><div id="objectCategoryMenu" class="object-category-menu"></div><p class="editor-menu-note">Somente chãos têm exemplos iniciais. As demais categorias começam vazias.</p></aside>
        <section class="map-editor-main">
          <div class="map-editor-panel active" id="mapa-editor"><div class="editor-toolbar"><button class="btn" id="exitEditorFullscreen" type="button">↙ Sair da tela cheia</button><button class="btn" id="toggleObjectLibrary" type="button">☷ Biblioteca</button><label class="btn btn-gold file-label">＋ Imagem-base<input id="createMapUpload" type="file" accept="image/*" hidden></label><button class="btn" id="createMapClear">Limpar área</button><label class="grid-control">Grade <input id="createGridSize" type="number" min="0" max="1000" value="70"></label><label class="grid-control">Encaixe <select id="objectSnap"><option value="locked">Travado</option><option value="free">Livre</option></select></label><button class="btn" id="createMapSave">Salvar projeto</button><button class="btn btn-gold" id="sendMapToSession">Abrir na transmissão</button><span id="createMapStatus" class="editor-status">Salvo neste dispositivo</span></div>
            <div class="editor-canvas-layout"><aside class="editor-object-library"><div class="asset-head"><div><small>BIBLIOTECA</small><b id="objectLibraryTitle">Chão</b></div></div><div id="objectLibraryList" class="object-library-list"></div><p class="asset-hint">Arraste um item para a área de trabalho. Ele começa em 1 quadrado.</p></aside><div class="create-map-stage" id="createMapStage"><div class="create-map-world grid-on" id="createMapWorld"><div class="map-empty"><span>▧</span><b>Área de criação vazia</b><small>Carregue uma imagem-base ou arraste itens da biblioteca.</small></div></div></div></div>
          </div>
          <div class="map-editor-panel" id="objetos-editor"><div class="editor-toolbar"><div><div class="eyebrow">BIBLIOTECA DE ELEMENTOS</div><h2>Criador de objetos</h2></div></div><div class="object-creator-layout">
            <form id="objectCreatorForm" class="panel object-creator-form"><label>Nome<input id="objectName" maxlength="60" placeholder="Ex.: Parede de pedra" required></label><label>Categoria<select id="objectCategory"><option>Chão</option><option>Paredes</option><option>Portas</option><option>Objetos</option><option>Iluminação</option><option>Decoração</option><option>Natureza</option><option>Outros</option></select></label><label>Imagem / textura<input id="objectTexture" type="file" accept="image/*" required></label><label>Preenchimento da imagem<select id="objectImageMode"><option value="repeat">Repetir (Tile)</option><option value="stretch">Esticar (Stretch)</option></select></label><label>Incremento ao mover (metros)<input id="objectMoveStep" type="number" min="0.5" max="20" step="0.5" value="1"></label><div class="object-live-preview"><small>PRÉVIA DA IMAGEM</small><div id="objectImagePreview" class="object-image-preview"><span>Selecione uma imagem para visualizar</span></div></div><div class="object-size-fields"><label>Largura (m / quadrados)<input id="objectWidth" type="number" min="1" max="100" value="1"></label><label>Altura (m / quadrados)<input id="objectHeight" type="number" min="1" max="100" value="1"></label></div><div id="wallHitboxFields" class="wall-hitbox-fields" hidden><b>Hitbox retangular da parede</b><p class="tiny muted">Arraste sobre a prévia para selecionar a área que bloqueia visão e luz; não define colisão física.</p><div id="wallHitboxPreview" class="wall-hitbox-preview" aria-label="Prévia real da parede; arraste para selecionar a hitbox"><img id="wallHitboxImage" alt="Prévia da imagem da parede"><i id="wallHitboxRect"></i></div><div class="object-size-fields"><label>Esquerda (%)<input id="hitboxX" type="number" min="0" max="100" value="0"></label><label>Topo (%)<input id="hitboxY" type="number" min="0" max="100" value="0"></label><label>Largura (%)<input id="hitboxW" type="number" min="1" max="100" value="100"></label><label>Altura (%)<input id="hitboxH" type="number" min="1" max="100" value="100"></label></div></div><button class="btn btn-gold" type="submit">Criar elemento</button></form>
            <div class="panel object-library-preview"><div class="asset-head"><div><small>ITENS CRIADOS</small><b>Minha biblioteca</b></div></div><div id="createdObjectList" class="created-object-list"></div></div></div>
          </div>
        </section>
      </div>
    </section>
    <section class="view" id="mapa">
      <div class="eyebrow">SALA / JOGADORES</div><h1>Transmissão do mapa</h1><p class="muted">Visualização do cenário durante a sessão. Prepare e organize mapas na aba Criação de mapas.</p>
      <div class="panel map-tools map-toolbar"><button class="btn" id="exitMapFullscreen" type="button">↙ Sair da tela cheia</button><div class="mode-switch"><button class="btn tool-active" id="editorMode">Visão do Mestre</button><button class="btn" id="playerMode">Prévia do jogador</button></div><span class="toolbar-sep"></span><label class="btn btn-gold file-label">Carregar imagem<input id="mapUpload" type="file" accept="image/*" hidden /></label><button class="btn" id="mapClear">Fechar mapa</button><span class="toolbar-sep"></span><button class="btn" id="zoomOut">−</button><input id="zoomValue" class="zoom-value" type="number" min="10" max="1000" step="1" value="100" aria-label="Zoom em porcentagem" /><span class="muted">%</span><button class="btn" id="zoomIn">+</button><button class="btn" id="zoomStep10">+10</button><button class="btn" id="zoomStep50">+50</button><button class="btn" id="zoomReset">100%</button><label class="grid-control">Grade <input id="gridSize" type="number" min="0" max="1000" step="1" value="70" /><small>px por quadrado · 0 desativa</small></label><label class="grid-control">Opacidade <input id="gridOpacity" type="range" min="0" max="100" value="35" /></label><label class="grid-control">Cor <input id="gridColor" type="color" value="#ffffff" /></label><span class="toolbar-sep"></span><button class="btn" id="wallTool" type="button">▱ Parede antiga</button><button class="btn" id="lightTool" type="button">✦ Colocar luz</button><label class="grid-control">Alcance da luz <input id="lightRadius" type="number" min="1" max="100" value="6" /> m</label><label class="grid-control">Prévia <select id="visionMode"><option value="master">Mestre — mapa normal</option><option value="players">Jogadores — visão escura</option></select></label><button class="btn" id="clearWalls">Limpar paredes antigas</button><button class="btn" id="clearLights">Limpar luzes</button><button class="btn" id="rulerTool">⌁ Régua</button><button class="btn" id="clearRuler">Limpar medição</button></div>
      <div class="map-workspace transmission-workspace"><aside class="asset-sidebar token-sidebar" id="tokenSidebar"><div class="asset-head"><div><small>PAINEL DO MESTRE</small><b>Personagens e criaturas</b></div></div><div class="token-tabs"><button class="asset-category selected" data-token-tab="players">Jogadores</button><button class="asset-category" data-token-tab="npcs">NPCs</button></div><section id="tokenListPanel"><div id="playerTokenList" class="player-token-list"></div></section><p class="asset-hint">A criação de personagens e Tokens vinculados será integrada à ficha original. Os registros antigos permanecem locais por enquanto.</p></aside><button class="map-panel-toggle" id="toggleTokenPanel" type="button" aria-label="Mostrar ou ocultar painel de Tokens">☷ Tokens</button><div class="map-stage" id="mapStage" tabindex="0" aria-label="Área de transmissão do mapa; arraste com botão direito ou botão do meio para mover"><div class="map-world" id="mapWorld"><div class="map-empty"><span>▧</span><b>Nenhum mapa carregado</b><small>Abra um mapa preparado na aba Criação de mapas.</small></div></div></div></div><p class="tiny muted">Esta área ainda é uma prévia local, sem transmissão em tempo real para jogadores conectados.</p>
    </section>

    <section class="view" id="notas">
      <div class="eyebrow">SEGREDOS E REGISTROS</div><h1>Notas do Mestre</h1><p class="muted">Anotações salvas automaticamente neste navegador.</p>
      <div class="panel notes-panel"><div class="notes-head"><b>Diário da campanha</b><span id="saveStatus">Salvo localmente</span></div><textarea id="notes" placeholder="Escreva aqui pistas, NPCs, segredos, acontecimentos e ideias para a próxima sessão..."></textarea></div>
    </section>
  </section>
</main>
<footer> MESA VIRTUAL DO MESTRE <span>•</span> PROJETO EM DESENVOLVIMENTO </footer>`;

const textureCategories=['Chão','Paredes','Portas','Objetos','Iluminação','Decoração','Natureza','Outros'];
const builtInTextures=[['Pedra antiga','Chão','stone'],['Lajes de mármore','Chão','marble'],['Tábuas de madeira','Chão','wood'],['Terra batida','Chão','earth']];
if(!state.mapObjects.length){
 state.mapObjects=builtInTextures.map((t,i)=>({id:'floor-'+i,name:t[0],category:t[1],kind:t[2],width:1,height:1,hitbox:null}));
 store.set('mapObjects',state.mapObjects);
}
let activeTextureCategory='Chão',selectedTexture=null,customTextures=[],mapMode='master',selectedToken=null,activeTokenTab='players';
function setMapMode(mode){
 mapMode=mode;$('#editorMode').classList.toggle('tool-active',mode==='master');$('#playerMode').classList.toggle('tool-active',mode==='player');
 $('#tokenSidebar').hidden=mode==='player';renderTokenLists();renderVision();renderMapTokens();
}
$('#editorMode').onclick=()=>setMapMode('master');$('#playerMode').onclick=()=>setMapMode('player');
document.querySelectorAll('[data-token-tab]').forEach(b=>b.onclick=()=>{activeTokenTab=b.dataset.tokenTab;renderTokenLists();});
function renderTokenLists(){
 document.querySelectorAll('[data-token-tab]').forEach(b=>b.classList.toggle('selected',b.dataset.tokenTab===activeTokenTab));
 const list=state.tokens.filter(t=>(t.type||'player')===(activeTokenTab==='npcs'?'npc':'player'));
 $('#playerTokenList').innerHTML=list.length?list.map(t=>'<div class="token-list-row"><button class="player-token '+(selectedToken===t.id?'selected':'')+'" data-token-select="'+t.id+'"><span class="token-avatar">'+escapeHtml((t.name||'?').slice(0,1).toUpperCase())+'</span><span>'+escapeHtml(t.name||'Sem nome')+'</span></button><button class="btn token-map-toggle" data-token-stealth="'+t.id+'">'+(t.stealth?'Revelar':'Tornar furtivo')+'</button><button class="btn token-map-toggle" data-token-map="'+t.id+'">'+(t.onMap?'Retirar':'Colocar')+'</button></div>').join(''):'<p class="empty-line">Nenhum registro nesta categoria.</p>';
 $('#playerTokenList').querySelectorAll('[data-token-select]').forEach(b=>b.onclick=()=>{selectedToken=b.dataset.tokenSelect;renderTokenLists();});
 $('#playerTokenList').querySelectorAll('[data-token-map]').forEach(b=>b.onclick=()=>{const t=state.tokens.find(x=>x.id===b.dataset.tokenMap);if(t){t.onMap=!t.onMap;store.set('mapTokens',state.tokens);renderTokenLists();renderMapTokens();}});
 $('#playerTokenList').querySelectorAll('[data-token-stealth]').forEach(b=>b.onclick=()=>{const t=state.tokens.find(x=>x.id===b.dataset.tokenStealth);if(t){t.stealth=!t.stealth;store.set('mapTokens',state.tokens);renderTokenLists();renderMapTokens();}});
}
function renderMapTokens(){
 const layer=$('#tokenLayer');if(!layer)return;layer.innerHTML='';
 state.tokens.filter(t=>t.onMap&&(mapMode==='master'||!t.stealth)).forEach(t=>{
  const wrap=document.createElement('div');wrap.className='map-token-wrap';wrap.style.left=t.x+'px';wrap.style.top=t.y+'px';
  const b=document.createElement('button');b.className='map-token'+(selectedToken===t.id?' selected':'')+(t.stealth?' token-stealth':'');b.textContent=(t.name||'?').slice(0,1).toUpperCase();b.title=(t.name||'Token')+(t.stealth?' · Furtivo':'');
  const stats=document.createElement('div');stats.className='token-map-stats';
  const acBlock=document.createElement('div');acBlock.className='token-stat-line';const acLabel=document.createElement('small');acLabel.textContent='CA '+(t.ac??10);const acTrack=document.createElement('div');acTrack.className='token-hp-track token-ac-track';const acFill=document.createElement('i');acFill.style.width=Math.min(100,Math.max(0,(Number(t.ac)||0)/30*100))+'%';acTrack.append(acFill);acBlock.append(acLabel,acTrack);
  const hpBlock=document.createElement('div');hpBlock.className='token-stat-line';const max=Math.max(1,Number(t.maxHP)||1),current=Math.max(0,Number(t.hp)||0);const hpLabel=document.createElement('small');hpLabel.textContent='PV '+current+'/'+max;const hp=document.createElement('div');hp.className='token-hp-track';const fill=document.createElement('i');fill.style.width=Math.min(100,current/max*100)+'%';hp.append(fill);hpBlock.append(hpLabel,hp);
  stats.append(acBlock,hpBlock);wrap.append(b,stats);
  b.addEventListener('pointerdown',e=>{if(mapMode!=='player')return;e.stopPropagation();const start=mapPoint(e),origin={x:t.x,y:t.y};b.setPointerCapture(e.pointerId);const move=ev=>{const p=mapPoint(ev);t.x=Math.max(0,origin.x+p.x-start.x);t.y=Math.max(0,origin.y+p.y-start.y);wrap.style.left=t.x+'px';wrap.style.top=t.y+'px';};const end=()=>{b.removeEventListener('pointermove',move);store.set('mapTokens',state.tokens);};b.addEventListener('pointermove',move);b.addEventListener('pointerup',end,{once:true});});
  layer.appendChild(wrap);
 });
}

const objectCategories=['Chão','Paredes','Portas','Objetos','Iluminação','Decoração','Natureza','Outros'];
function readImageData(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}
function renderObjectCategories(){
 $('#objectCategoryMenu').innerHTML=objectCategories.map(c=>'<button class="object-category-button '+(c===activeTextureCategory?'active':'')+'" data-object-category="'+c+'">'+c+'</button>').join('');
 $('#objectCategoryMenu').querySelectorAll('[data-object-category]').forEach(b=>b.onclick=()=>{activeTextureCategory=b.dataset.objectCategory;renderObjectCategories();renderObjectLibrary();});
}
function renderObjectLibrary(){
 const items=state.mapObjects.filter(o=>o.category===activeTextureCategory);
 $('#objectLibraryTitle').textContent=activeTextureCategory;
 $('#objectLibraryList').innerHTML=items.length?items.map(o=>'<button class="object-library-card" draggable="true" data-object-id="'+o.id+'"><span class="object-library-thumb '+(o.kind?'texture-'+o.kind:'')+'" '+(o.image?'style="background-image:url('+o.image+')"':'')+'></span><span>'+escapeHtml(o.name)+'</span></button>').join(''):'<p class="empty-line">Nenhum item criado nesta categoria.</p>';
 $('#objectLibraryList').querySelectorAll('[data-object-id]').forEach(b=>b.addEventListener('dragstart',e=>e.dataTransfer.setData('text/object-id',b.dataset.objectId)));
}
function renderCreatedObjects(){
 $('#createdObjectList').innerHTML=state.mapObjects.length?state.mapObjects.map(o=>'<div class="created-object-row"><span class="object-library-thumb" '+(o.image?'style="background-image:url('+o.image+')"':'')+'></span><div><b>'+escapeHtml(o.name)+'</b><small>'+escapeHtml(o.category)+'</small></div><button class="remove" data-delete-object="'+o.id+'">×</button></div>').join(''):'<p class="empty-line">Nenhum elemento criado ainda.</p>';
 $('#createdObjectList').querySelectorAll('[data-delete-object]').forEach(b=>b.onclick=()=>{state.mapObjects=state.mapObjects.filter(o=>o.id!==b.dataset.deleteObject);store.set('mapObjects',state.mapObjects);renderCreatedObjects();renderObjectLibrary();});
}
function renderPlacedObjects(){
 const world=$('#createMapWorld');if(!world)return;
 world.querySelectorAll('.placed-object').forEach(n=>n.remove());
 const grid=Math.max(1,Number($('#createGridSize').value)||70);
 state.placedMapObjects.forEach(p=>{
  const o=state.mapObjects.find(x=>x.id===p.objectId);if(!o)return;
  p.w=p.w||grid;p.h=p.h||grid;p.imageMode=p.imageMode||o.imageMode||'repeat';p.tileW=p.tileW||grid;p.tileH=p.tileH||grid;
  const el=document.createElement('div');el.className='placed-object'+(p.selected?' selected':'');el.style.left=p.x+'px';el.style.top=p.y+'px';el.style.width=p.w+'px';el.style.height=p.h+'px';el.title=o.name;
  if(o.image){
   if(p.imageMode==='repeat'){el.style.backgroundImage='url("'+o.image+'")';el.style.backgroundRepeat='repeat';el.style.backgroundSize=(p.tileW||grid)+'px '+(p.tileH||grid)+'px';}
   else {const img=document.createElement('img');img.src=o.image;img.alt=o.name;img.draggable=false;img.style.width='100%';img.style.height='100%';img.style.objectFit='fill';el.appendChild(img);}
  } else el.classList.add('texture-'+(o.kind||'stone'));
  const mode=document.createElement('select');mode.className='placed-image-mode';mode.title='Modo de imagem';mode.innerHTML='<option value="repeat">Repetir</option><option value="stretch">Esticar</option>';mode.value=p.imageMode;mode.addEventListener('pointerdown',e=>e.stopPropagation());mode.addEventListener('change',e=>{p.imageMode=e.target.value;store.set('placedMapObjects',state.placedMapObjects);renderPlacedObjects();});el.appendChild(mode);
  const handles=['n','s','e','w','ne','nw','se','sw'];
  handles.forEach(dir=>{const h=document.createElement('i');h.className='resize-handle handle-'+dir;h.dataset.handle=dir;h.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation();p.selected=true;const sx=e.clientX,sy=e.clientY,ox=p.x,oy=p.y,ow=p.w,oh=p.h;
    h.setPointerCapture(e.pointerId);
    const move=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;let x=ox,y=oy,w=ow,hh=oh;
      if(dir.includes('e'))w=Math.max(12,ow+dx);if(dir.includes('s'))hh=Math.max(12,oh+dy);
      if(dir.includes('w')){w=Math.max(12,ow-dx);x=ox+(ow-w);}if(dir.includes('n')){hh=Math.max(12,oh-dy);y=oy+(oh-hh);}
      p.x=x;p.y=y;p.w=w;p.h=hh;el.style.left=x+'px';el.style.top=y+'px';el.style.width=w+'px';el.style.height=hh+'px';
    };
    const done=()=>{h.removeEventListener('pointermove',move);h.removeEventListener('pointerup',done);store.set('placedMapObjects',state.placedMapObjects);};
    h.addEventListener('pointermove',move);h.addEventListener('pointerup',done);h.addEventListener('pointercancel',done);
  });el.appendChild(h);});
  el.addEventListener('pointerdown',e=>{if(e.target.closest('.resize-handle,.placed-image-mode'))return;if(e.button!==0)return;e.stopPropagation();p.selected=true;world.querySelectorAll('.placed-object').forEach(n=>n.classList.toggle('selected',n===el));const origin={x:p.x,y:p.y},begin={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);const move=ev=>{let x=origin.x+ev.clientX-begin.x,y=origin.y+ev.clientY-begin.y;if($('#objectSnap').value==='locked'){const step=Math.max(0.5,Number(p.moveStep||o.moveStep)||1)*grid;x=Math.round(x/step)*step;y=Math.round(y/step)*step;}p.x=x;p.y=y;el.style.left=x+'px';el.style.top=y+'px';};const done=()=>{el.removeEventListener('pointermove',move);store.set('placedMapObjects',state.placedMapObjects);};el.addEventListener('pointermove',move);el.addEventListener('pointerup',done,{once:true});el.addEventListener('pointercancel',done,{once:true});});
  world.appendChild(el);
 });
}
function renderEditorGrid(){const w=$('#createMapWorld'),g=Math.max(0,Number($('#createGridSize').value)||0);w.style.setProperty('--editor-grid-size',Math.max(1,g)+'px');w.classList.toggle('grid-on',g>0);}
function loadEditorBackground(){const w=$('#createMapWorld');w.innerHTML='';if(state.editorMapImage){const img=document.createElement('img');img.className='editor-background';img.src=state.editorMapImage;img.alt='Imagem-base';w.appendChild(img);}renderEditorGrid();renderPlacedObjects();}
function initMapCreation(){
 document.querySelectorAll('[data-create-panel]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-create-panel]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.map-editor-panel').forEach(p=>p.classList.toggle('active',p.id===b.dataset.createPanel));});
 renderObjectCategories();renderObjectLibrary();renderCreatedObjects();
 $('#objectCategory').onchange=()=>$('#wallHitboxFields').hidden=$('#objectCategory').value!=='Paredes';
 const hitPreview=$('#wallHitboxPreview'),hitRect=$('#wallHitboxRect');let hitStart=null,creatorImage=null;
 const refreshCreatorPreview=()=>{const mode=$('#objectImageMode').value,preview=$('#objectImagePreview'),wallImage=$('#wallHitboxImage');preview.style.backgroundImage=creatorImage?'url("'+creatorImage+'")':'none';preview.style.backgroundRepeat=mode==='repeat'?'repeat':'no-repeat';preview.style.backgroundSize=mode==='repeat'?'48px 48px':'100% 100%';preview.classList.toggle('preview-stretch',mode==='stretch');if(creatorImage){preview.innerHTML='';wallImage.src=creatorImage;wallImage.style.display='block';}else{preview.innerHTML='<span>Selecione uma imagem para visualizar</span>';wallImage.removeAttribute('src');wallImage.style.display='none';}};
 $('#objectTexture').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{creatorImage=await readImageData(file);refreshCreatorPreview();}catch{creatorImage=null;}});
 $('#objectImageMode').addEventListener('change',refreshCreatorPreview);
 const updateHitbox=(e)=>{const r=hitPreview.getBoundingClientRect(),x=Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y=Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100));const left=Math.min(hitStart.x,x),top=Math.min(hitStart.y,y),width=Math.max(1,Math.abs(x-hitStart.x)),height=Math.max(1,Math.abs(y-hitStart.y));$('#hitboxX').value=Math.round(left);$('#hitboxY').value=Math.round(top);$('#hitboxW').value=Math.round(width);$('#hitboxH').value=Math.round(height);hitRect.style.left=left+'%';hitRect.style.top=top+'%';hitRect.style.width=width+'%';hitRect.style.height=height+'%';};
 hitPreview.addEventListener('pointerdown',e=>{const r=hitPreview.getBoundingClientRect();hitStart={x:Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y:Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))};hitPreview.setPointerCapture(e.pointerId);updateHitbox(e);});
 hitPreview.addEventListener('pointermove',e=>{if(hitStart)updateHitbox(e);});
 hitPreview.addEventListener('pointerup',()=>hitStart=null);hitPreview.addEventListener('pointercancel',()=>hitStart=null);
 $('#objectCreatorForm').onsubmit=async e=>{e.preventDefault();const f=$('#objectTexture').files?.[0];if(!f)return;try{const category=$('#objectCategory').value,image=creatorImage||await readImageData(f),obj={id:'obj-'+Date.now(),name:$('#objectName').value.trim(),category,image,imageMode:$('#objectImageMode').value||'repeat',moveStep:Math.max(0.5,Number($('#objectMoveStep').value)||1),width:Math.max(1,Number($('#objectWidth').value)||1),height:Math.max(1,Number($('#objectHeight').value)||1),hitbox:category==='Paredes'?{x:Number($('#hitboxX').value)||0,y:Number($('#hitboxY').value)||0,w:Number($('#hitboxW').value)||100,h:Number($('#hitboxH').value)||100}:null};state.mapObjects.push(obj);store.set('mapObjects',state.mapObjects);activeTextureCategory=category;renderObjectCategories();renderObjectLibrary();renderCreatedObjects();e.target.reset();creatorImage=null;$('#objectImagePreview').innerHTML='<span>Selecione uma imagem para visualizar</span>';$('#wallHitboxImage').removeAttribute('src');$('#wallHitboxImage').style.display='none';$('#objectWidth').value=1;$('#objectHeight').value=1;$('#objectMoveStep').value=1;$('#wallHitboxFields').hidden=true;}catch(err){$('#createMapStatus').textContent='Falha ao importar a imagem. Tente um arquivo menor.';}};
 $('#createMapUpload').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{state.editorMapImage=await readImageData(f);store.set('editorMapImage',state.editorMapImage);loadEditorBackground();}catch(err){$('#createMapStatus').textContent='Não foi possível carregar a imagem-base.';}e.target.value='';};
 $('#createMapClear').onclick=()=>{if(!confirm('Limpar a imagem-base e os itens posicionados?'))return;state.editorMapImage=null;state.placedMapObjects=[];store.set('editorMapImage',null);store.set('placedMapObjects',[]);loadEditorBackground();};
 $('#createGridSize').oninput=renderEditorGrid;
 $('#createMapSave').onclick=()=>{store.set('editorMapImage',state.editorMapImage);store.set('mapObjects',state.mapObjects);store.set('placedMapObjects',state.placedMapObjects);$('#createMapStatus').textContent='Projeto salvo neste dispositivo';};
 $('#toggleObjectLibrary').onclick=()=>$('.editor-object-library').classList.toggle('library-collapsed');
 $('#exitEditorFullscreen').onclick=()=>navigate('inicio');
 $('#createMapStage').addEventListener('dragover',e=>e.preventDefault());
 $('#createMapStage').addEventListener('drop',e=>{e.preventDefault();const id=e.dataTransfer.getData('text/object-id');if(!state.mapObjects.some(o=>o.id===id))return;const r=$('#createMapWorld').getBoundingClientRect(),g=Math.max(1,Number($('#createGridSize').value)||70);let x=e.clientX-r.left,y=e.clientY-r.top;if($('#objectSnap').value==='locked'){x=Math.round(x/g)*g;y=Math.round(y/g)*g;}const obj=state.mapObjects.find(o=>o.id===id);const step=Math.max(0.5,Number(obj?.moveStep)||1)*g;if($('#objectSnap').value==='locked'){x=Math.round(x/step)*step;y=Math.round(y/step)*step;}state.placedMapObjects.push({id:'placed-'+Date.now(),objectId:id,x,y,w:Math.max(1,Number(obj?.width)||1)*g,h:Math.max(1,Number(obj?.height)||1)*g,tileW:g,tileH:g,moveStep:obj?.moveStep||1,imageMode:obj?.imageMode||'repeat'});store.set('placedMapObjects',state.placedMapObjects);renderPlacedObjects();});
 $('#sendMapToSession').onclick=()=>{if(!state.editorMapImage){$('#createMapStatus').textContent='Adicione uma imagem-base primeiro.';return;}state.mapUrl=state.editorMapImage;$('#mapWorld').innerHTML='<img class="map-image" src="'+state.mapUrl+'" alt="Mapa"><canvas class="vision-canvas" id="visionCanvas" aria-hidden="true"></canvas><div class="token-layer" id="tokenLayer"></div>';const img=$('#mapWorld .map-image');img.addEventListener('load',()=>{setupVisionCanvas();applyMapTransform();});navigate('mapa');};
 if(state.editorMapImage)loadEditorBackground();else{renderEditorGrid();renderPlacedObjects();}
 $('#toggleTokenPanel').onclick=()=>$('#tokenSidebar').classList.toggle('panel-collapsed');
 $('#exitMapFullscreen').onclick=()=>navigate('inicio');
}

function navigate(id) {
  document.body.classList.toggle('map-fullscreen',id==='mapa');
  document.body.classList.toggle('editor-fullscreen',id==='criar-mapa');
  document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(document.body.classList.contains('map-fullscreen')||document.body.classList.contains('editor-fullscreen')))navigate('inicio');});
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
  if(state.mapUrl&&state.mapUrl.startsWith('blob:'))URL.revokeObjectURL(state.mapUrl);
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
renderObjectCategories();renderObjectLibrary();renderCreatedObjects();initMapCreation();setMapMode('master');
renderDice();renderHistory();renderInitiative();renderEncounters();
initExtras();
