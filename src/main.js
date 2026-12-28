import { initExtras } from './extras.js';
import { createCampaignRecord, normalizeWorkspace } from './campaign-model.js';
import './style.css';

const $ = (s, root=document) => root.querySelector(s);
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('mvm:'+key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('mvm:'+key, JSON.stringify(value)); return true; } catch (error) { console.error('Não foi possível salvar "'+key+'" no armazenamento local:',error); return false; } }
};
const state = {
  dice: store.get('dice', []),
  notes: store.get('notes', ''),
  initiative: store.get('initiative', []),
  encounters: store.get('encounters', []),
  history: store.get('history', []),
  mapUrl: null,
  mapProjects: store.get('mapProjects', []),
  mapObjects: store.get('mapObjects', []),
  placedMapObjects: store.get('placedMapObjects', []),
  walls: store.get('mapWalls', []),
  lights: store.get('mapLights', []),
  tokens: store.get('mapTokens', []),
  workspace: normalizeWorkspace(store.get('workspace', null))
};
state.tokens=state.tokens.map(t=>({...t,type:t.type||'player',onMap:t.onMap??true,ac:t.ac??10,hp:t.hp??10,maxHP:t.maxHP??10,stealth:t.stealth??true,darkVision:Math.max(0,Number(t.darkVision)||0),sheet:{abilities:{STR:0,DEX:0,CON:0,INT:0,WIS:0,CHA:0},skills:{},proficiencyBonus:2,advantage:false,...(t.sheet||{})}}));
let editorZoom=1;
let editorViewportFrame=0;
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
    <button class="nav" data-target="criar-mapa">▧ <span>Criação de mapas</span></button>
    <button class="nav" data-target="mapa">◉ <span>Mapa</span></button>
    <div class="side-label tools-label">CAMPANHA</div>
    <button class="nav" data-target="fichas">▣ <span>Fichas</span></button>
    <button class="nav" data-target="jogadores">♟ <span>Jogadores</span></button>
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
        <button class="quick" data-go="criar-mapa"><span class="quick-icon">▧</span><b>Criar mapa</b><small>Editor e biblioteca</small></button><button class="quick" data-go="mapa"><span class="quick-icon">◉</span><b>Mapa</b><small>Mapa da sessão</small></button>
      </div>
      <div class="notice"><b>Sobre esta versão</b><p>Este painel já funciona localmente no navegador. Para jogadores entrarem de outros dispositivos, compartilhar dados ao vivo e transmitir tela, ainda será necessário configurar o servidor online.</p></div>
    </section>

    

    

    <section class="view" id="criar-mapa">
      <div class="eyebrow">OFICINA DE CENÁRIOS</div><h1>Criação de mapas</h1><p class="muted">Editor independente da transmissão, com menu de ferramentas, categorias, biblioteca e área de trabalho.</p>
      <div class="map-editor-shell">
        <aside class="map-editor-menu"><div class="editor-menu-title">ESPAÇO DE TRABALHO</div><button class="editor-menu-item active" data-create-panel="mapa-editor">▧ <span>Editor do mapa</span></button><button class="editor-menu-item" data-create-panel="objetos-editor">▦ <span>Criador de objetos</span></button><div class="editor-menu-divider"></div><div class="editor-menu-title">CATEGORIAS</div><div id="objectCategoryMenu" class="object-category-menu"></div><p class="editor-menu-note">Biblioteca inicial com materiais prontos. Use o Criador de objetos para adicionar suas próprias imagens.</p></aside>
        <section class="map-editor-main">
          <div class="map-editor-panel active" id="mapa-editor"><div class="editor-toolbar"><button class="btn" id="exitEditorFullscreen" type="button">↙ Sair da tela cheia</button><button class="btn" id="toggleObjectLibrary" type="button">☷ Biblioteca</button><button class="btn" id="editorZoomOut" type="button" title="Diminuir zoom">−</button><button class="btn" id="editorZoomReset" type="button" title="Redefinir zoom">100%</button><button class="btn" id="editorZoomIn" type="button" title="Aumentar zoom">＋</button><span class="editor-status">Arraste com botão direito ou roda pressionada para mover · roda para zoom</span><button class="btn" id="createMapClear">Limpar área</button><label class="grid-control">Grade <input id="createGridSize" type="number" min="0" max="1000" value="70"></label><label class="grid-control">Encaixe <select id="objectSnap"><option value="grid">Encaixe ativado</option><option value="free">Modo Livre</option><option value="off">Encaixe desativado</option></select></label><button class="btn" id="createMapSave">Salvar projeto</button><button class="btn btn-gold" id="sendMapToSession">Abrir na transmissão</button><span id="createMapStatus" class="editor-status">Salvo neste dispositivo</span></div>
            <div class="editor-canvas-layout"><aside class="editor-object-library"><div class="asset-head"><div><small>BIBLIOTECA</small><b id="objectLibraryTitle">Chão</b></div></div><div id="objectLibraryList" class="object-library-list"></div><p class="asset-hint">Arraste um item para a área de trabalho. Ele começa em 1 quadrado.</p></aside><div class="create-map-stage" id="createMapStage"><div class="create-map-world grid-on" id="createMapWorld"><div class="map-empty"><span>▧</span><b>Área de criação vazia</b><small>Arraste itens da biblioteca para construir o cenário.</small></div></div></div></div>
          </div>
          <div class="map-editor-panel" id="objetos-editor"><div class="editor-toolbar"><div><div class="eyebrow">BIBLIOTECA DE ELEMENTOS</div><h2>Criador de objetos</h2></div></div><div class="object-creator-layout">
            <form id="objectCreatorForm" class="panel object-creator-form"><label>Nome<input id="objectName" maxlength="60" placeholder="Ex.: Parede de pedra" required></label><label>Categoria<select id="objectCategory"><option>Chão</option><option>Paredes</option><option>Portas</option><option>Objetos</option><option>Iluminação</option><option>Decoração</option><option>Natureza</option><option>Outros</option></select></label><label>Imagem / textura<input id="objectTexture" type="file" accept="image/*" required></label><label>Preenchimento da imagem<select id="objectImageMode"><option value="repeat">Repetir (Tile)</option><option value="stretch">Esticar (Stretch)</option></select></label><label>Incremento ao mover (metros)<input id="objectMoveStep" type="number" min="0.5" max="20" step="0.5" value="1"></label><div class="object-live-preview"><small>PRÉVIA DA IMAGEM</small><div id="objectImagePreview" class="object-image-preview"><span>Selecione uma imagem para visualizar</span></div></div><div class="object-size-fields"><label>Largura (m / quadrados)<input id="objectWidth" type="number" min="1" max="100" value="1"></label><label>Altura (m / quadrados)<input id="objectHeight" type="number" min="1" max="100" value="1"></label></div><div class="object-hitbox-tools"><b>HITBOX DA TEXTURA</b><p class="tiny muted">Ative e arraste com o botão esquerdo sobre a imagem para marcar a área da hitbox.</p><div class="hitbox-actions"><button class="btn" id="enableObjectHitbox" type="button">Adicionar hitbox</button><button class="btn btn-danger" id="removeObjectHitbox" type="button" disabled>Remover hitbox</button></div><small id="objectHitboxStatus" class="hitbox-help">Sem hitbox — o item será criado sem área definida.</small></div><button class="btn btn-gold" type="submit">Criar elemento</button></form>
            <div class="panel object-library-preview"><div class="asset-head"><div><small>ITENS CRIADOS</small><b>Minha biblioteca</b></div></div><div id="createdObjectList" class="created-object-list"></div></div></div>
          </div>
        </section>
      </div>
    </section>
    <section class="view" id="fichas">
      <div class="eyebrow">ARQUIVO DE PERSONAGENS</div><h1>Fichas</h1>
      <p class="muted">O arquivo original da ficha fica em um módulo separado, dentro deste mesmo aplicativo. A Mesa lê os dados salvos para criar Tokens sem alterar a ficha.</p>
      <div class="panel original-sheet-panel">
        <div class="original-sheet-toolbar"><div><b>Ficha D&D original — módulo independente</b><p class="tiny muted">A ficha original abre aqui dentro da Mesa, sem perder suas ferramentas. Use “Importar como Token” para levar uma cópia do personagem ao mapa.</p></div><div class="original-sheet-import"><select id="originalSheetSelect"><option value="">Carregando fichas...</option></select><button class="btn btn-gold" id="importOriginalSheet" type="button">Importar como Token</button></div></div>
        <div class="original-sheet-frame-wrap"><iframe id="originalSheetFrame" src="/fichas/FichaD%26D.html" title="Ficha D&D original"></iframe></div>
        <p class="tiny muted" id="originalSheetStatus" role="status">Carregando a ficha original...</p>
      </div>
      <div class="panel character-transfer-panel">
        <div class="eyebrow">TRANSFERÊNCIA DE PERSONAGEM</div><h2>Código e exportação</h2>
        <p class="tiny muted">O código numérico de 6 dígitos funciona como atalho local neste dispositivo. Para enviar uma ficha a outro dispositivo sem servidor, use o pacote compactado abaixo.</p>
        <label>Personagem para transferir<select id="transferCharacterSelect"><option value="">Selecione um Token</option></select></label>
        <div class="transfer-actions"><button class="btn btn-gold" id="generateShortCharacterCode" type="button">Gerar código de 6 dígitos</button><button class="btn" id="exportCharacterPackage" type="button">Gerar pacote compacto</button></div>
        <div class="short-code-result" id="shortCharacterCodeResult" hidden></div>
        <label>Código / pacote compactado<textarea id="characterTransferText" rows="4" spellcheck="false" placeholder="O código compactado aparecerá aqui. Também é possível colar um pacote recebido."></textarea></label>
        <div class="transfer-actions"><button class="btn" id="copyCharacterPackage" type="button">Copiar pacote</button><button class="btn" id="importCharacterPackage" type="button">Importar pacote</button></div>
        <p class="tiny muted" id="characterTransferStatus" aria-live="polite">A exportação compactada pode ser enviada por mensagem. O código de seis dígitos precisa de um serviço online para funcionar entre dispositivos.</p>
      </div>
      <button class="btn" id="backToStartFromSheets" type="button">← Voltar à tela inicial</button>
    </section>
    <section class="view" id="jogadores">
      <div class="eyebrow">MEMBROS DA CAMPANHA</div><h1>Jogadores</h1>
      <p class="muted">Somente personagens vinculados ao cargo Jogador aparecem nesta área. NPCs continuam na área de Fichas.</p>
      <div class="panel" id="campaignPlayersPanel"><p class="empty-line">Nenhuma campanha local selecionada.</p></div>
      <button class="btn" id="backToStartFromPlayers" type="button">← Voltar à tela inicial</button>
    </section>
    <section class="view" id="mapa">
      <div class="eyebrow">MESA VIRTUAL</div><h1>Mapa</h1>
      <div class="panel map-tools map-toolbar" id="mapToolbar"><button class="btn" id="exitMapFullscreen" type="button">↙ Sair da tela cheia</button><div class="mode-switch"><button class="btn tool-active" id="editorMode">Visão do Mestre</button><button class="btn" id="playerMode">Prévia do jogador</button></div><select id="quickRollAbility" class="quick-roll-ability" aria-label="Atributo para rolagem"><option value="STR">Força</option><option value="DEX">Destreza</option><option value="CON">Constituição</option><option value="INT">Inteligência</option><option value="WIS">Sabedoria</option><option value="CHA">Carisma</option></select><button class="btn btn-gold" id="quickRollButton" type="button">Rolar d20</button><span class="map-online-status" id="mapOnlineStatus">Offline · conexão online não configurada</span><span class="toolbar-sep"></span><button class="btn" id="mapClear">Fechar mapa</button><span class="toolbar-sep"></span><button class="btn" id="zoomOut">−</button><input id="zoomValue" class="zoom-value" type="number" min="10" max="1000" step="1" value="100" aria-label="Zoom em porcentagem" /><span class="muted">%</span><button class="btn" id="zoomIn">+</button><button class="btn" id="zoomStep10">+10</button><button class="btn" id="zoomStep50">+50</button><button class="btn" id="zoomReset">100%</button><label class="grid-control">Grade <input id="gridSize" type="number" min="0" max="1000" step="1" value="70" /><small>px por quadrado · 0 desativa</small></label><span class="toolbar-sep"></span><button class="btn" id="visionPreviewToggle" type="button">◉ Visão: Mestre</button><div hidden><button id="wallTool" type="button"></button><button id="lightTool" type="button"></button><button id="clearWalls" type="button"></button><button id="clearLights" type="button"></button><input id="lightRadius" type="number" value="6"><input id="gridOpacity" type="number" min="0" max="100" value="35"><input id="gridColor" type="color" value="#ffffff"><select id="visionMode"><option value="master">Mestre</option><option value="players">Jogadores</option></select></div><span class="toolbar-sep"></span><span class="grid-control">Áreas temporárias</span><button class="btn" id="areaCircleTool" type="button">◯ Circular</button><button class="btn" id="areaConeTool" type="button">△ Cone</button><button class="btn" id="areaLineTool" type="button">／ Reta</button></div>
      <div class="map-workspace transmission-workspace"><aside class="asset-sidebar token-sidebar" id="tokenSidebar"><div class="asset-head"><div><small>PARTICIPANTES</small><b>Lista da mesa</b></div></div><div class="token-create-form" id="tokenCreateForm"><label>Nome do Token<input id="newTokenName" maxlength="60" placeholder="Nome do personagem" required></label><label>Tipo<select id="newTokenType"><option value="player">Jogador</option><option value="npc">NPC</option></select></label><label>Retrato<input id="newTokenImage" type="file" accept="image/*"></label><div class="token-stat-inputs"><label>CA<input id="newTokenAC" type="number" min="0" max="40" value="10"></label><label>PV<input id="newTokenHP" type="number" min="1" max="999" value="10"></label></div><small class="muted">Modificadores de atributo para rolagens</small><div class="token-stat-inputs token-ability-inputs"><label>FOR<input id="newTokenSTR" type="number" min="-10" max="20" value="0"></label><label>DES<input id="newTokenDEX" type="number" min="-10" max="20" value="0"></label><label>CON<input id="newTokenCON" type="number" min="-10" max="20" value="0"></label><label>INT<input id="newTokenINT" type="number" min="-10" max="20" value="0"></label><label>SAB<input id="newTokenWIS" type="number" min="-10" max="20" value="0"></label><label>CAR<input id="newTokenCHA" type="number" min="-10" max="20" value="0"></label></div><button class="btn btn-gold" id="createTokenButton" type="button">Criar Token</button></div><input id="tokenSearch" class="token-search" type="search" placeholder="Pesquisar jogador ou NPC..."><section class="token-list-section"><b>JOGADORES</b><div id="playersTokenList" class="player-token-list"></div></section><section class="token-list-section"><b>NPCs</b><div id="npcsTokenList" class="player-token-list"></div></section></aside><button class="map-panel-toggle" id="toggleTokenPanel" type="button">☷ Participantes</button><button class="map-sheet-toggle" id="toggleCharacterPanel" type="button">▤ Ficha</button><div class="map-stage" id="mapStage" tabindex="0" aria-label="Mapa da mesa"><div class="map-world" id="mapWorld"><div class="map-empty map-empty-select"><span>▧</span><b>Nenhum mapa selecionado</b><small>Clique aqui para escolher um mapa.</small><button class="btn btn-gold" id="chooseMapButton" type="button">Escolher mapa</button></div></div><div class="map-initiative-strip" id="mapInitiativeStrip" aria-live="polite"></div><div class="table-dice-tray" id="tableDiceTray" aria-live="polite"><div class="table-dice-model" id="tableDiceModel">d20</div><div class="table-dice-info"><b id="tableDiceTitle">Selecione um Token</b><small id="tableDiceDetail">As rolagens aparecerão aqui na mesa.</small></div><button class="table-dice-close" id="tableDiceClose" type="button">×</button></div></div><aside class="character-sidebar" id="characterSidebar"><div class="character-sidebar-head"><small>FICHA COMPLETA</small><b id="characterSidebarTitle">Ficha de personagem</b></div><div id="characterSheetContent" class="character-sheet-content"></div></aside>
    </section>

    
  </section>
</main>
<footer> MESA VIRTUAL DO MESTRE <span>•</span> PROJETO EM DESENVOLVIMENTO </footer>`;

const textureCategories=['Chão','Paredes','Portas','Objetos','Iluminação','Decoração','Natureza','Outros'];
function builtinImage(kind,bg,mid,detail){
 const patterns={
  stone:'<path d="M0 62H256M0 128H256M0 194H256M64 0V62M190 62V128M88 128V194M170 194V256" stroke="'+detail+'" stroke-width="5" opacity=".55"/>',
  marble:'<path d="M-20 40C50 10 70 100 140 55S220 35 280 5M-20 170C50 120 95 220 160 160S230 145 280 120" fill="none" stroke="'+detail+'" stroke-width="5" opacity=".5"/>',
  wood:'<path d="M0 64H256M0 128H256M0 192H256M30 0V64M210 64V128M80 128V192M180 192V256" stroke="'+detail+'" stroke-width="4" opacity=".55"/><path d="M15 30h35m75 65h55m-110 65h60m70 65h35" stroke="'+detail+'" opacity=".35" stroke-width="3"/>',
  earth:'<g fill="'+detail+'" opacity=".55"><circle cx="30" cy="42" r="5"/><circle cx="100" cy="90" r="7"/><circle cx="205" cy="55" r="4"/><circle cx="65" cy="190" r="6"/><circle cx="175" cy="210" r="7"/><circle cx="230" cy="150" r="5"/></g>',
  brick:'<path d="M0 64H256M0 128H256M0 192H256M64 0V64M190 64V128M64 128V192M190 192V256" stroke="'+detail+'" stroke-width="6"/>',
  wallwood:'<path d="M35 0V256M90 0V256M145 0V256M200 0V256" stroke="'+detail+'" stroke-width="7"/><path d="M0 40H256M0 215H256" stroke="'+detail+'" stroke-width="10"/>'
 };
 const isTexture=['stone','marble','wood','earth','brick','wallwood'].includes(kind);
 let art='';
 if(isTexture) art=patterns[kind]||'';
 else if(kind==='door') art='<rect x="57" y="24" width="142" height="208" rx="8" fill="'+mid+'" stroke="'+detail+'" stroke-width="10"/><path d="M75 42h106v172H75z" fill="none" stroke="'+bg+'" stroke-width="5"/><circle cx="170" cy="130" r="8" fill="#e8c66f"/>';
 else if(kind==='gate') art='<path d="M45 220V70Q128 -5 211 70V220" fill="none" stroke="'+detail+'" stroke-width="18"/><path d="M70 220V85M105 220V55M150 220V55M185 220V85" stroke="'+mid+'" stroke-width="13"/>';
 else if(kind==='table') art='<rect x="35" y="45" width="186" height="166" rx="20" fill="'+mid+'" stroke="'+detail+'" stroke-width="12"/><path d="M55 65h146v126H55z" fill="none" stroke="'+bg+'" stroke-width="5"/>';
 else if(kind==='barrel') art='<ellipse cx="128" cy="55" rx="68" ry="28" fill="'+mid+'" stroke="'+detail+'" stroke-width="9"/><path d="M60 55Q40 128 60 201Q128 238 196 201Q216 128 196 55" fill="'+mid+'" stroke="'+detail+'" stroke-width="10"/><path d="M54 95H202M52 166H204" stroke="'+detail+'" stroke-width="12"/>';
 else if(kind==='chest') art='<rect x="42" y="83" width="172" height="116" rx="12" fill="'+mid+'" stroke="'+detail+'" stroke-width="12"/><path d="M42 112Q128 8 214 112" fill="'+mid+'" stroke="'+detail+'" stroke-width="12"/><rect x="113" y="116" width="30" height="42" rx="5" fill="#d8b65f"/>';
 else if(kind==='bed') art='<rect x="38" y="28" width="180" height="200" rx="18" fill="'+mid+'" stroke="'+detail+'" stroke-width="10"/><rect x="52" y="42" width="152" height="60" rx="12" fill="'+bg+'"/><path d="M52 112H204V210H52z" fill="'+mid+'" stroke="'+detail+'" stroke-width="5"/>';
 else if(kind==='torch'||kind==='candle'||kind==='lantern'||kind==='brazier') art='<circle cx="128" cy="128" r="92" fill="'+mid+'" opacity=".22"/><path d="M128 45C80 90 111 105 128 125C151 97 171 83 128 45Z" fill="#ffd56e" stroke="#fff0b0" stroke-width="7"/><path d="M105 135h46l-10 76h-26z" fill="'+detail+'" stroke="'+bg+'" stroke-width="5"/>';
 else if(kind==='tree'||kind==='bush'||kind==='mushroom'||kind==='flower') art='<circle cx="128" cy="128" r="82" fill="'+mid+'" stroke="'+detail+'" stroke-width="9"/><circle cx="88" cy="92" r="38" fill="'+bg+'" opacity=".55"/><circle cx="162" cy="150" r="44" fill="'+detail+'" opacity=".35"/><circle cx="145" cy="92" r="22" fill="'+bg+'" opacity=".45"/>';
 else if(kind==='rock'||kind==='statue'||kind==='column'||kind==='stairs') art='<path d="M45 190L58 105L105 52L175 62L215 130L194 202L112 220Z" fill="'+mid+'" stroke="'+detail+'" stroke-width="12"/><path d="M75 150L125 85L175 150" fill="none" stroke="'+bg+'" stroke-width="8" opacity=".6"/>';
 else art='<circle cx="128" cy="128" r="86" fill="'+mid+'" stroke="'+detail+'" stroke-width="12"/><path d="M128 55V201M55 128H201" stroke="'+bg+'" stroke-width="12" stroke-linecap="round"/>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><rect width="256" height="256" rx="'+(isTexture?0:24)+'" fill="'+bg+'"/>'+art+(isTexture?'':'<circle cx="128" cy="128" r="116" fill="none" stroke="#ffffff" stroke-opacity=".14" stroke-width="4"/>')+'</svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
const starterCatalog=[
 ['floor-stone','Pedra antiga','Chão','stone','#514b42','#81786b','#302c27','repeat'],
 ['floor-marble','Lajes de mármore','Chão','marble','#aaa397','#ddd4c3','#6e685f','repeat'],
 ['floor-wood','Tábuas de madeira','Chão','wood','#67472e','#9a7046','#3a281d','repeat'],
 ['floor-earth','Terra batida','Chão','earth','#59452f','#806341','#302619','repeat'],
 ['floor-grass','Grama','Chão','tree','#35452d','#61764a','#202b1c','repeat'],
 ['floor-sand','Areia','Chão','earth','#a58b5d','#c5aa74','#76603d','repeat'],
 ['wall-stone','Parede de pedra','Paredes','stone','#555047','#827866','#292620','repeat'],
 ['wall-brick','Parede de tijolos','Paredes','brick','#704b3c','#a16c53','#3b2922','repeat'],
 ['wall-wood','Parede de madeira','Paredes','wallwood','#68482f','#a4774c','#33251b','repeat'],
 ['wall-cave','Rocha de caverna','Paredes','rock','#45413a','#777064','#25231f','stretch'],
 ['door-wood','Porta de madeira','Portas','door','#49301f','#8a603a','#241910','stretch'],
 ['door-iron','Porta de ferro','Portas','door','#34383b','#737a7e','#171a1c','stretch'],
 ['door-gate','Portão de masmorra','Portas','gate','#34302a','#82745c','#171411','stretch'],
 ['door-secret','Porta secreta','Portas','door','#51412e','#92744a','#2c2117','stretch'],
 ['object-table','Mesa de madeira','Objetos','table','#3d2b20','#94663d','#211710','stretch'],
 ['object-barrel','Barril','Objetos','barrel','#49301e','#95633a','#21150e','stretch'],
 ['object-chest','Baú','Objetos','chest','#49301e','#a16a36','#21150e','stretch'],
 ['object-bed','Cama','Objetos','bed','#3e3029','#9b7660','#211a16','stretch'],
 ['light-torch','Tocha acesa','Iluminação','torch','#4b2d16','#d28a2f','#21150b','stretch'],
 ['light-candle','Vela','Iluminação','candle','#6b573c','#ead9a7','#302417','stretch'],
 ['light-brazier','Braseiro','Iluminação','brazier','#46362a','#ba7130','#21170f','stretch'],
 ['light-lantern','Lanterna','Iluminação','lantern','#4b3a22','#d6a34a','#21180e','stretch'],
 ['decor-statue','Estátua','Decoração','statue','#575149','#aaa397','#302c27','stretch'],
 ['decor-column','Coluna','Decoração','column','#776e5f','#c1b59e','#3b352c','stretch'],
 ['decor-rug','Tapete','Decoração','table','#4b2523','#9a5140','#241313','stretch'],
 ['decor-skull','Crânio','Decoração','rock','#a59b82','#e1d7bd','#514936','stretch'],
 ['nature-tree','Árvore','Natureza','tree','#243a25','#527744','#142016','stretch'],
 ['nature-bush','Arbusto','Natureza','bush','#30442a','#6b8542','#192319','stretch'],
 ['nature-rock','Rocha','Natureza','rock','#4c4942','#858075','#292722','stretch'],
 ['nature-flower','Flores','Natureza','flower','#4b3c35','#c58b8d','#261e1b','stretch'],
 ['other-stairs','Escada de pedra','Outros','stairs','#514a40','#928675','#2c2924','stretch'],
 ['other-portal','Portal mágico','Outros','gate','#2e2442','#8c6cc5','#171022','stretch'],
 ['other-trap','Armadilha','Outros','column','#493b2c','#a27d4b','#211a12','stretch'],
 ['other-bridge','Ponte de madeira','Outros','wood','#49301e','#95663d','#21150e','repeat']
];
function seedStarterCatalog(){
 const existing=new Map(state.mapObjects.map(o=>[o.id,o]));
 const legacyFloors=state.mapObjects.filter(o=>/^floor-[0-3]$/.test(o.id));
 for(let index=0;index<starterCatalog.length;index++){
  const item=starterCatalog[index];
  const [id,name,category,kind,bg,mid,detail,imageMode]=item;
  const asset={id,name,category,kind,image:builtinImage(kind,bg,mid,detail),imageMode,moveStep:1,width:category==='Paredes'?3:1,height:category==='Paredes'?1:1,hitbox:category==='Paredes'?{x:0,y:0,w:100,h:100}:null,builtin:true};
  if(existing.has(id)) Object.assign(existing.get(id),asset);
  else if(index<4 && legacyFloors[index]) Object.assign(legacyFloors[index],{...asset,id:legacyFloors[index].id});
  else state.mapObjects.push(asset);
 }
 store.set('mapObjects',state.mapObjects);
}
seedStarterCatalog();
let activeTextureCategory='Chão',selectedTexture=null,customTextures=[],mapMode='master',selectedToken=null,activeTokenTab='players';
function setMapMode(mode){
 mapMode=mode;$('#editorMode').classList.toggle('tool-active',mode==='master');$('#playerMode').classList.toggle('tool-active',mode==='player');
 $('#tokenSidebar').hidden=mode==='player';
 ['zoomOut','zoomIn','zoomStep10','zoomStep50','zoomReset','zoomValue'].forEach(id=>{const control=$('#'+id);if(control)control.disabled=mode==='player';});
 renderTokenLists();renderVision();renderMapTokens();
}
$('#editorMode').onclick=()=>setMapMode('master');$('#playerMode').onclick=()=>setMapMode('player');
document.querySelectorAll('[data-token-tab]').forEach(b=>b.onclick=()=>{activeTokenTab=b.dataset.tokenTab;renderTokenLists();});
function renderTokenLists(){
 const query=($('#tokenSearch')?.value||'').trim().toLocaleLowerCase('pt-BR');
 const renderList=(type,targetId)=>{
  const target=$('#'+targetId);if(!target)return;
  const list=state.tokens.filter(t=>(t.type||'player')===type&&(t.name||'').toLocaleLowerCase('pt-BR').includes(query));
  target.innerHTML=list.length?list.map(t=>'<div class="token-list-row"><button type="button" draggable="true" class="player-token '+(selectedToken===t.id?'selected':'')+'" data-token-select="'+t.id+'"><span class="token-avatar">'+escapeHtml((t.name||'?').slice(0,1).toUpperCase())+'</span><span>'+escapeHtml(t.name||'Sem nome')+'</span></button></div>').join(''):'<p class="empty-line">Nenhum registro encontrado.</p>';
  target.querySelectorAll('[data-token-select]').forEach(b=>{
   const token=state.tokens.find(t=>t.id===b.dataset.tokenSelect);
   b.onclick=()=>{selectedToken=b.dataset.tokenSelect;renderTokenLists();renderCharacterSidebar();renderMapTokens();};
   b.draggable=true;b.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/token-id',token.id);e.dataTransfer.effectAllowed='copy';});
   b.oncontextmenu=e=>{e.preventDefault();if(token)showTokenContextMenu(token,e.clientX,e.clientY);};
   let holdTimer=null,moved=false;
   b.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;moved=false;const x=e.clientX,y=e.clientY;holdTimer=setTimeout(()=>{holdTimer=null;if(!moved&&token)showTokenContextMenu(token,x,y);},550);});
   b.addEventListener('pointermove',()=>{moved=true;if(holdTimer){clearTimeout(holdTimer);holdTimer=null;}});
   ['pointerup','pointercancel','pointerleave'].forEach(type=>b.addEventListener(type,()=>{if(holdTimer){clearTimeout(holdTimer);holdTimer=null;}}));
  });
 };
 renderList('player','playersTokenList');renderList('npc','npcsTokenList');
}
$('#tokenSearch').addEventListener('input',renderTokenLists);
$('#createTokenButton').onclick=async()=>{
 const name=$('#newTokenName').value.trim();if(!name){alert('Informe o nome do Token.');return;}
 const file=$('#newTokenImage').files?.[0];let image='';
 if(file){if(!file.type.startsWith('image/')){alert('Selecione uma imagem válida.');return;}image=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file);});}
 const hp=Math.max(1,Number($('#newTokenHP').value)||10);
 const token={id:'token-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,type:$('#newTokenType').value,image,ac:Math.max(0,Number($('#newTokenAC').value)||10),hp,maxHP:hp,x:0,y:0,onMap:false,stealth:true,darkVision:0,sheet:{abilities:{STR:Number($('#newTokenSTR').value)||0,DEX:Number($('#newTokenDEX').value)||0,CON:Number($('#newTokenCON').value)||0,INT:Number($('#newTokenINT').value)||0,WIS:Number($('#newTokenWIS').value)||0,CHA:Number($('#newTokenCHA').value)||0},skills:{},proficiencyBonus:2,advantage:false}};
 state.tokens.push(token);store.set('mapTokens',state.tokens);renderTransferCharacters();$('#newTokenName').value='';$('#newTokenImage').value='';renderTokenLists();selectedToken=token.id;renderCharacterSidebar();renderMapTokens();
};

function tokenCanSeePoint(x,y){
 const cell=Math.max(8,Number($('#gridSize').value)||70);
 for(const light of state.lights){
  const radius=Math.max(1,Math.min(100,Number($('#lightRadius').value)||6))*cell;
  if(Math.hypot(x-light.x,y-light.y)<=radius&&!state.walls.some(r=>segmentHitsRect(light.x,light.y,x,y,r)))return true;
 }
 for(const token of state.tokens){
  if((token.type||'player')!=='player'||token.stealth)continue;
  const blocks=Math.max(0,Number(token.darkVision)||0);if(!blocks)continue;
  const tx=(Number(token.x)||0)+cell/2,ty=(Number(token.y)||0)+cell/2,radius=blocks*cell;
  if(Math.hypot(x-tx,y-ty)<=radius&&!state.walls.some(r=>segmentHitsRect(tx,ty,x,y,r)))return true;
 }
 return false;
}
function renderMapTokens(){
 const layer=$('#tokenLayer');if(!layer)return;layer.innerHTML='';
 const cell=Math.max(8,Number($('#gridSize').value)||70);
 state.tokens.filter(t=>t.onMap&&(mapMode==='master'||(!t.stealth&&((t.type||'player')==='player'||tokenCanSeePoint((Number(t.x)||0)+cell/2,(Number(t.y)||0)+cell/2))))).forEach(t=>{
  const wrap=document.createElement('div');wrap.className='map-token-wrap';wrap.style.left=t.x+'px';wrap.style.top=t.y+'px';
  const b=document.createElement('button');b.className='map-token'+(selectedToken===t.id?' selected':'')+(t.stealth?' token-stealth':'');b.title=(t.name||'Token')+(t.stealth?' · Furtivo':'');b.setAttribute('aria-label',t.name||'Token');
  const portrait=document.createElement('span');portrait.className='map-token-portrait';
  const portraitUrl=typeof t.image==='string'&&t.image.startsWith('data:image/')?t.image:(typeof t.portrait==='string'&&t.portrait.startsWith('data:image/')?t.portrait:'');
  if(portraitUrl){const portraitImage=document.createElement('img');portraitImage.src=portraitUrl;portraitImage.alt='';portrait.appendChild(portraitImage);}else portrait.textContent=(t.name||'?').slice(0,1).toUpperCase();
  const frame=document.createElement('img');frame.className='map-token-frame';frame.src='/assets/token-frame.webp';frame.alt='';frame.draggable=false;
  b.append(portrait,frame);
  const stats=document.createElement('div');stats.className='token-map-stats';
  const acBlock=document.createElement('div');acBlock.className='token-stat-line token-ac-only';const acLabel=document.createElement('small');acLabel.textContent='CA '+(t.ac??10);acBlock.append(acLabel);
  const hpBlock=document.createElement('div');hpBlock.className='token-stat-line';const max=Math.max(1,Number(t.maxHP)||1),current=Math.max(0,Number(t.hp)||0);const hpLabel=document.createElement('small');hpLabel.textContent='PV '+current+'/'+max;const hp=document.createElement('div');hp.className='token-hp-track';const fill=document.createElement('i');fill.style.width=Math.min(100,current/max*100)+'%';hp.append(fill);hpBlock.append(hpLabel,hp);
  stats.append(acBlock,hpBlock);wrap.append(b,stats);
  b.addEventListener('pointerdown',e=>{if(mapMode!=='player')return;e.stopPropagation();const start=mapPoint(e),origin={x:t.x,y:t.y};b.setPointerCapture(e.pointerId);const move=ev=>{const p=mapPoint(ev);t.x=Math.max(0,origin.x+p.x-start.x);t.y=Math.max(0,origin.y+p.y-start.y);wrap.style.left=t.x+'px';wrap.style.top=t.y+'px';};const end=()=>{b.removeEventListener('pointermove',move);store.set('mapTokens',state.tokens);renderVision();renderMapTokens();};b.addEventListener('pointermove',move);b.addEventListener('pointerup',end,{once:true});});
  b.addEventListener('click',e=>{e.stopPropagation();selectedToken=t.id;renderTokenLists();renderCharacterSidebar();renderMapTokens();});
  b.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();showTokenContextMenu(t,e.clientX,e.clientY);});
  layer.appendChild(wrap);
 });
}

function renderCharacterSidebar(){
 const token=state.tokens.find(t=>t.id===selectedToken);
 const title=$('#characterSidebarTitle'),content=$('#characterSheetContent');
 if(token)$('#characterSidebar').classList.remove('panel-collapsed');
 title.textContent=token?.name||'Ficha do personagem';
 if(!token){content.innerHTML='<p class="tiny muted">Selecione um personagem na lista ou no mapa.</p>';return;}
 const abilities=token.sheet?.abilities||{};
 const fields=[['STR','Força'],['DEX','Destreza'],['CON','Constituição'],['INT','Inteligência'],['WIS','Sabedoria'],['CHA','Carisma']];
 content.innerHTML='<p class="tiny muted">Editar cópia do Token. Se veio da ficha original, as alterações também serão gravadas nos campos correspondentes dela.</p>'+
 '<div class="character-edit-grid"><label>CA<input id="editTokenAC" type="number" value="'+Number(token.ac||10)+'"></label><label>PV atual<input id="editTokenHP" type="number" value="'+Number(token.hp||0)+'"></label><label>PV máximo<input id="editTokenMaxHP" type="number" value="'+Number(token.maxHP||0)+'"></label><label>Proficiência<input id="editTokenPB" type="number" value="'+Number(token.sheet?.proficiencyBonus||2)+'"></label>'+
 fields.map(([key,label])=>'<label>'+label+'<input data-edit-ability="'+key+'" type="number" value="'+Number(abilities[key]||0)+'"></label>').join('')+
 '</div><button class="btn btn-gold" id="saveTokenSheet" type="button">Salvar alterações</button><button class="btn" id="openFichasTab" type="button">Abrir ficha original</button><p class="tiny muted" id="tokenEditStatus"></p>';
 $('#saveTokenSheet').onclick=()=>{
  token.ac=Math.max(0,Number($('#editTokenAC').value)||0);token.hp=Math.max(0,Number($('#editTokenHP').value)||0);token.maxHP=Math.max(0,Number($('#editTokenMaxHP').value)||0);
  token.sheet=token.sheet||{};token.sheet.abilities=token.sheet.abilities||{};
  fields.forEach(([key])=>{token.sheet.abilities[key]=Number(content.querySelector('[data-edit-ability="'+key+'"]').value)||0;});
  token.sheet.proficiencyBonus=Math.max(0,Number($('#editTokenPB').value)||0);
  if(token.sourceSheet?.storageKey&&token.sourceSheet?.originalData){
   const c=token.sourceSheet.originalData;c.ac=token.ac;c.pv=token.hp;c.pvmax=token.maxHP;
   c.FOR=token.sheet.abilities.STR;c.AGI=token.sheet.abilities.DEX;c.CON=token.sheet.abilities.CON;c.INT=token.sheet.abilities.INT;c.SAB=token.sheet.abilities.WIS;c.CAR=token.sheet.abilities.CHA;
   localStorage.setItem(token.sourceSheet.storageKey,JSON.stringify(c));
  }
  store.set('mapTokens',state.tokens);renderTokenLists();renderMapTokens();renderTransferCharacters();
  $('#tokenEditStatus').textContent='Alterações salvas no Token'+(token.sourceSheet?' e nos campos compatíveis da ficha original.':'.');
 };
 $('#openFichasTab').onclick=()=>navigate('fichas');
}
function showTokenSheet(token){
 selectedToken=token.id;renderTokenLists();renderCharacterSidebar();navigate('fichas');
}
function showTokenContextMenu(token,clientX,clientY){
 document.querySelectorAll('.token-context-menu').forEach(n=>n.remove());
 const menu=document.createElement('div');menu.className='token-context-menu';
 Object.assign(menu.style,{position:'fixed',left:Math.max(8,Math.min(innerWidth-190,clientX))+'px',top:Math.max(8,Math.min(innerHeight-220,clientY))+'px',zIndex:'10000'});
 const add=(label,fn)=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=e=>{e.stopPropagation();menu.remove();fn();};menu.appendChild(button);};
 add('Ficha original',()=>showTokenSheet(token));
 add(token.stealth?'Revelar Token':'Tornar furtivo',()=>{token.stealth=!token.stealth;store.set('mapTokens',state.tokens);renderTokenLists();renderMapTokens();renderVision();});
 add(token.onMap?'Retirar do mapa':'Colocar no mapa',()=>{token.onMap=!token.onMap;store.set('mapTokens',state.tokens);renderTokenLists();renderMapTokens();});
 add('Visão',()=>{
  const current=Number(token.darkVision)>0?String(token.darkVision):'Não';
  const answer=window.prompt('Visão no escuro em blocos. Digite um número ou “Não” para desativar:',current);
  if(answer===null)return;
  const value=answer.trim().toLocaleLowerCase('pt-BR');
  if(value==='não'||value==='nao'||value==='n'||value==='')token.darkVision=0;
  else{const parsed=Number(value);if(!Number.isFinite(parsed)||parsed<0){window.alert('Informe “Não” ou um número de blocos igual ou maior que zero.');return;}token.darkVision=Math.floor(parsed);}
  store.set('mapTokens',state.tokens);renderVision();renderMapTokens();renderTokenLists();
 });
 document.body.appendChild(menu);
 const close=e=>{if(!menu.contains(e.target)){menu.remove();document.removeEventListener('pointerdown',close,true);}};
 document.addEventListener('pointerdown',close,true);
}

let copiedPlacedMapObject=null;
const objectCategories=['Chão','Paredes','Portas','Objetos','Iluminação','Decoração','Natureza','Outros'];
function readImageData(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}
function renderObjectCategories(){
 $('#objectCategoryMenu').innerHTML=objectCategories.map(c=>'<button class="object-category-button '+(c===activeTextureCategory?'active':'')+'" data-object-category="'+c+'"><span>'+c+'</span><small>'+state.mapObjects.filter(o=>o.category===c).length+'</small></button>').join('');
 $('#objectCategoryMenu').querySelectorAll('[data-object-category]').forEach(b=>b.onclick=()=>{activeTextureCategory=b.dataset.objectCategory;renderObjectCategories();renderObjectLibrary();});
}
function renderObjectLibrary(){
 const items=state.mapObjects.filter(o=>o.category===activeTextureCategory);
 $('#objectLibraryTitle').textContent=activeTextureCategory;
 $('#objectLibraryList').innerHTML=items.length?items.map(o=>'<button class="object-library-card" draggable="true" data-object-id="'+o.id+'"><span class="object-library-thumb '+(o.kind?'texture-'+o.kind:'')+'" '+(o.image?'style="background-image:url(\''+o.image+'\');background-size:'+(o.imageMode==='repeat'?'cover':'cover')+'"':'')+'></span><span>'+escapeHtml(o.name)+'</span></button>').join(''):'<p class="empty-line">Nenhum item criado nesta categoria.</p>';
 $('#objectLibraryList').querySelectorAll('[data-object-id]').forEach(b=>b.addEventListener('dragstart',e=>e.dataTransfer.setData('text/object-id',b.dataset.objectId)));
}
function renderCreatedObjects(){
 $('#createdObjectList').innerHTML=state.mapObjects.length?state.mapObjects.map(o=>'<div class="created-object-row"><span class="object-library-thumb" '+(o.image?'style="background-image:url('+o.image+')"':'')+'></span><div><b>'+escapeHtml(o.name)+'</b><small>'+escapeHtml(o.category)+'</small></div><button class="remove" data-delete-object="'+o.id+'">×</button></div>').join(''):'<p class="empty-line">Nenhum elemento criado ainda.</p>';
 $('#createdObjectList').querySelectorAll('[data-delete-object]').forEach(b=>b.onclick=()=>{state.mapObjects=state.mapObjects.filter(o=>o.id!==b.dataset.deleteObject);store.set('mapObjects',state.mapObjects);renderCreatedObjects();renderObjectLibrary();});
}
function snapObjectPosition(x,y,w,h,grid,mode,items,exclude=null){
 if(mode==='off')return{x,y};
 const threshold=Math.max(8,grid*.24),others=items.filter(q=>q!==exclude),xs=[],ys=[];
 others.forEach(q=>{const qx=Number(q.x)||0,qy=Number(q.y)||0;xs.push(qx,qx+(Number(q.w)||grid));ys.push(qy,qy+(Number(q.h)||grid));});
 const snapAxis=(pos,size,edges)=>{
  let best=mode==='grid'?Math.round(pos/grid)*grid:pos;
  let distance=mode==='grid'?Math.abs(best-pos):Infinity;
  edges.forEach(edge=>[edge,edge-size].forEach(candidate=>{const d=Math.abs(candidate-pos);if(d<=threshold&&d<distance){best=candidate;distance=d;}}));
  return best;
 };
 return{x:snapAxis(x,w,xs),y:snapAxis(y,h,ys)};
}
function renderPlacedObjects(){
 const world=$('#createMapWorld');if(!world)return;
 world.querySelectorAll('.placed-object,.object-context-menu').forEach(n=>n.remove());
 const stage=$('#createMapStage');
 const grid=Math.max(1,Number($('#createGridSize').value)||70);
 const snapMode=$('#objectSnap')?.value||'grid';
 const getObject=p=>state.mapObjects.find(x=>x.id===p.objectId);
 // O mundo cresce conforme o conteúdo, sem uma tela quadrada ou limite fixo.
 const bounds=state.placedMapObjects.reduce((b,p)=>{const x=Number(p.x)||0,y=Number(p.y)||0,w=Math.max(12,Number(p.w)||grid),h=Math.max(12,Number(p.h)||grid);return{w:Math.max(b.w,x+w+grid),h:Math.max(b.h,y+h+grid)};},{w:Math.max(1200,stage?.clientWidth||1200),h:Math.max(900,stage?.clientHeight||900)});
 world.style.width=Math.ceil(bounds.w)+'px';world.style.height=Math.ceil(bounds.h)+'px';
 world.style.minWidth='0';world.style.minHeight='0';
 const view=stage?.getBoundingClientRect(),worldRect=world.getBoundingClientRect();
 const margin=grid*3;
 const visible=view?{left:(stage.scrollLeft-margin)/editorZoom,top:(stage.scrollTop-margin)/editorZoom,right:(stage.scrollLeft+stage.clientWidth+margin)/editorZoom,bottom:(stage.scrollTop+stage.clientHeight+margin)/editorZoom}:null;
 const snapPosition=(p,x,y)=>snapObjectPosition(x,y,p.w,p.h,grid,snapMode,state.placedMapObjects,p);
  const zoom=()=>Math.max(.01,Number(editorZoom)||1);
 const selectItem=(p,el)=>{
  state.placedMapObjects.forEach(q=>q.selected=q===p);
  world.querySelectorAll('.placed-object').forEach(n=>n.classList.toggle('selected',n===el));
 };
 const bindDrag=(handle,onMove,onDone)=>{
  let active=true;
  const move=e=>{if(!active||e.pointerId!==handle._pid)return;onMove(e);};
  const done=e=>{
   if(!active||e.pointerId!==handle._pid)return;
   active=false;
   document.removeEventListener('pointermove',move);
   document.removeEventListener('pointerup',done);
   document.removeEventListener('pointercancel',done);
   handle.removeEventListener('lostpointercapture',lost);
   onDone?.();
  };
  const lost=e=>done(e);
  document.addEventListener('pointermove',move);
  document.addEventListener('pointerup',done);
  document.addEventListener('pointercancel',done);
  handle.addEventListener('lostpointercapture',lost,{once:true});
 };
 state.placedMapObjects.forEach(p=>{
  const o=getObject(p);if(!o)return;
  // Itens fora da câmera permanecem no projeto, mas não ocupam o DOM.
  if(visible&&(p.x+p.w<visible.left||p.y+p.h<visible.top||p.x>visible.right||p.y>visible.bottom))return;
  p.x=Number(p.x)||0;p.y=Number(p.y)||0;p.w=Math.max(12,Number(p.w)||grid);p.h=Math.max(12,Number(p.h)||grid);p.rotation=Number(p.rotation)||0;
  p.imageMode=p.imageMode||o.imageMode||'repeat';p.tileW=p.tileW||grid;p.tileH=p.tileH||grid;
  const wall=o.category==='Paredes';
  const el=document.createElement('div');el.className='placed-object'+(p.selected?' selected':'');
  Object.assign(el.style,{left:p.x+'px',top:p.y+'px',width:p.w+'px',height:p.h+'px',transform:'rotate('+p.rotation+'deg)'});
  el.title=o.name;
  const visual=document.createElement('div');visual.className='placed-object-visual';
  if(o.image){
   if(p.imageMode==='repeat'){visual.style.backgroundImage='url("'+o.image+'")';visual.style.backgroundRepeat='repeat';visual.style.backgroundSize=(p.tileW||grid)+'px '+(p.tileH||grid)+'px';}
   else{
    const img=document.createElement('img');img.src=o.image;img.alt=o.name;img.draggable=false;
    const hb=o.hitbox&&wall?o.hitbox:null;
    if(hb&&Number(hb.w)>0&&Number(hb.h)>0){
     img.style.width=(10000/Number(hb.w))+'%';img.style.height=(10000/Number(hb.h))+'%';img.style.maxWidth='none';img.style.position='absolute';
     img.style.left=(-Number(hb.x||0)/Number(hb.w)*100)+'%';img.style.top=(-Number(hb.y||0)/Number(hb.h)*100)+'%';
    }else{img.style.width='100%';img.style.height='100%';}
    img.style.objectFit='fill';visual.appendChild(img);
   }
  }else visual.classList.add('texture-'+(o.kind||'stone'));
  el.appendChild(visual);
  const mode=document.createElement('select');mode.className='placed-image-mode';mode.title='Modo de imagem';
  mode.innerHTML='<option value="repeat">Repetir</option><option value="stretch">Esticar</option>';mode.value=p.imageMode;
  mode.addEventListener('pointerdown',e=>e.stopPropagation());
  mode.addEventListener('change',e=>{p.imageMode=e.target.value;store.set('placedMapObjects',state.placedMapObjects);renderPlacedObjects();});
  el.appendChild(mode);
  const handle=(cls,title)=>{const h=document.createElement('i');h.className=cls;h.title=title;h.draggable=false;return h;};
  const dirs=['n','s','e','w','ne','nw','se','sw'];
  dirs.forEach(dir=>{
   const h=handle('resize-handle handle-'+dir,'Arraste para redimensionar');
   h.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.shiftKey)return;e.preventDefault();e.stopPropagation();selectItem(p,el);
    const pid=e.pointerId,sx=e.clientX,sy=e.clientY,ox=p.x,oy=p.y,ow=p.w,oh=p.h,rad=p.rotation*Math.PI/180,cos=Math.cos(rad),sin=Math.sin(rad);
    h._pid=pid;
    try{h.setPointerCapture(pid);}catch{}
    bindDrag(h,ev=>{
     const sxScreen=(ev.clientX-sx)/zoom(),syScreen=(ev.clientY-sy)/zoom();
     const dx=sxScreen*cos+syScreen*sin,dy=-sxScreen*sin+syScreen*cos;
     let w=ow,hg=oh;
     if(dir.includes('e'))w=Math.max(12,ow+dx);
     if(dir.includes('w'))w=Math.max(12,ow-dx);
     if(dir.includes('s'))hg=Math.max(12,oh+dy);
     if(dir.includes('n'))hg=Math.max(12,oh-dy);
     const shiftLocalX=dir.includes('w')?ow-w:0,shiftLocalY=dir.includes('n')?oh-hg:0;
     const x=ox+shiftLocalX*cos-shiftLocalY*sin,y=oy+shiftLocalX*sin+shiftLocalY*cos;
     Object.assign(p,{x,y,w,h:hg});
     Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:hg+'px'});
    },()=>store.set('placedMapObjects',state.placedMapObjects));
   });
   el.appendChild(h);
  });
  const rot=handle('rotate-handle','Arraste para girar');rot.textContent='↻';
  rot.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.shiftKey)return;e.preventDefault();e.stopPropagation();selectItem(p,el);
   const rect=el.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
   const start=Math.atan2(e.clientY-cy,e.clientX-cx),initial=p.rotation;rot._pid=e.pointerId;
   try{rot.setPointerCapture(e.pointerId);}catch{}
   bindDrag(rot,ev=>{
    const now=Math.atan2(ev.clientY-cy,ev.clientX-cx);
    let angle=initial+(now-start)*180/Math.PI;
    if(ev.shiftKey)angle=Math.round(angle/15)*15;
    p.rotation=angle;el.style.transform='rotate('+angle+'deg)';
   },()=>store.set('placedMapObjects',state.placedMapObjects));
  });
  el.appendChild(rot);
  const showObjectMenu=()=>{
   world.querySelectorAll('.object-context-menu').forEach(n=>n.remove());
   const menu=document.createElement('div');menu.className='object-context-menu';
   Object.assign(menu.style,{left:(p.x+Math.min(p.w,grid))+'px',top:(p.y+Math.min(p.h,grid))+'px'});
   const action=(label,fn,danger=false)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(danger)b.className='danger';b.addEventListener('pointerdown',ev=>ev.stopPropagation());b.onclick=ev=>{ev.stopPropagation();menu.remove();fn();};menu.appendChild(b);};
   action('Duplicar',()=>{const q={...p,id:'placed-'+Date.now(),x:p.x+20,y:p.y+20,selected:true};state.placedMapObjects.forEach(v=>v.selected=false);state.placedMapObjects.push(q);store.set('placedMapObjects',state.placedMapObjects);renderPlacedObjects();});
   action('Copiar',()=>{copiedPlacedMapObject={...p};showObjectMenu();});
   if(copiedPlacedMapObject)action('Colar',()=>{const q={...copiedPlacedMapObject,id:'placed-'+Date.now(),x:p.x+20,y:p.y+20,selected:true};state.placedMapObjects.forEach(v=>v.selected=false);state.placedMapObjects.push(q);store.set('placedMapObjects',state.placedMapObjects);renderPlacedObjects();});
   action('Apagar',()=>{state.placedMapObjects=state.placedMapObjects.filter(v=>v!==p);store.set('placedMapObjects',state.placedMapObjects);renderPlacedObjects();},true);
   world.appendChild(menu);
  };
  el.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.shiftKey||e.target.closest('.resize-handle,.rotate-handle,.placed-image-mode,.object-context-menu'))return;
   e.preventDefault();e.stopPropagation();selectItem(p,el);
   const pid=e.pointerId,sx=e.clientX,sy=e.clientY,ox=p.x,oy=p.y;let moved=false;el.classList.add('is-dragging');el._pid=pid;
   try{el.setPointerCapture(pid);}catch{}
   bindDrag(el,ev=>{
    const dx=(ev.clientX-sx)/zoom(),dy=(ev.clientY-sy)/zoom();
    if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>3)moved=true;
    if(!moved)return;
    const pos=snapPosition(p,ox+dx,oy+dy);p.x=pos.x;p.y=pos.y;
    el.style.left=p.x+'px';el.style.top=p.y+'px';
   },()=>{el.classList.remove('is-dragging');if(moved){store.set('placedMapObjects',state.placedMapObjects);}else showObjectMenu();});
  });
  el.addEventListener('contextmenu',e=>{e.preventDefault();selectItem(p,el);showObjectMenu();});
  world.appendChild(el);
 });
}
function renderEditorGrid(){const w=$('#createMapWorld'),g=Math.max(0,Number($('#createGridSize').value)||0);w.style.setProperty('--editor-grid-size',Math.max(1,g)+'px');w.classList.toggle('grid-on',g>0);w.style.backgroundColor='#0b0a09';}
function loadEditorBackground(){const w=$('#createMapWorld');w.innerHTML='';renderEditorGrid();renderPlacedObjects();}
function initMapCreation(){
 $('#objectSnap').addEventListener('change',()=>renderPlacedObjects());
 document.querySelectorAll('[data-create-panel]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-create-panel]').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.map-editor-panel').forEach(p=>p.classList.toggle('active',p.id===b.dataset.createPanel));});
 renderObjectCategories();renderObjectLibrary();renderCreatedObjects();
 const preview=$('#objectImagePreview');let creatorImage=null,hitBox=null,hitDrag=null,hitboxEnabled=false;
 const hitRect=document.createElement('i');hitRect.className='object-hitbox-rect';hitRect.hidden=true;preview.appendChild(hitRect);
 const enableBtn=$('#enableObjectHitbox'),removeBtn=$('#removeObjectHitbox'),hitStatus=$('#objectHitboxStatus');
 const paintHitbox=()=>{
  hitRect.hidden=!hitboxEnabled||!hitBox;
  if(hitBox){hitRect.style.left=hitBox.x+'%';hitRect.style.top=hitBox.y+'%';hitRect.style.width=hitBox.w+'%';hitRect.style.height=hitBox.h+'%';}
  enableBtn.disabled=hitboxEnabled;removeBtn.disabled=!hitboxEnabled;
  hitStatus.textContent=hitboxEnabled?(hitBox?'Hitbox definida — arraste novamente para substituir.':'Arraste sobre a textura para definir a hitbox.'):'Sem hitbox — o item será criado sem área definida.';
  preview.classList.toggle('hitbox-editing',hitboxEnabled);
 };
 const refreshCreatorPreview=()=>{
  const mode=$('#objectImageMode').value;
  preview.style.backgroundImage=creatorImage?'url("'+creatorImage+'")':'none';
  preview.style.backgroundRepeat=mode==='repeat'?'repeat':'no-repeat';
  preview.style.backgroundSize=mode==='repeat'?'48px 48px':'100% 100%';
  preview.classList.toggle('preview-stretch',mode==='stretch');
  preview.querySelector('span')?.remove();
  if(!creatorImage){const span=document.createElement('span');span.textContent='Selecione uma imagem para visualizar';preview.prepend(span);}
  paintHitbox();
 };
 $('#objectTexture').addEventListener('change',async e=>{
  const file=e.target.files?.[0];if(!file)return;
  try{creatorImage=await readImageData(file);hitBox=null;hitboxEnabled=false;refreshCreatorPreview();}
  catch{creatorImage=null;refreshCreatorPreview();}
 });
 $('#objectImageMode').addEventListener('change',refreshCreatorPreview);
 enableBtn.onclick=()=>{if(!creatorImage){hitStatus.textContent='Selecione uma textura primeiro.';return;}hitboxEnabled=true;hitBox=null;paintHitbox();};
 removeBtn.onclick=()=>{hitboxEnabled=false;hitBox=null;hitDrag=null;paintHitbox();};
 const hitPoint=e=>{const r=preview.getBoundingClientRect();return{x:Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100)),y:Math.max(0,Math.min(100,(e.clientY-r.top)/r.height*100))};};
 preview.addEventListener('pointerdown',e=>{
  if(!hitboxEnabled||e.button!==0||!creatorImage)return;
  e.preventDefault();e.stopPropagation();const pt=hitPoint(e);
  hitDrag={pointerId:e.pointerId,start:pt};preview.setPointerCapture(e.pointerId);
  hitBox={x:pt.x,y:pt.y,w:0,h:0};paintHitbox();
 });
 preview.addEventListener('pointermove',e=>{
  if(!hitDrag||hitDrag.pointerId!==e.pointerId)return;
  const pt=hitPoint(e),x=Math.min(hitDrag.start.x,pt.x),y=Math.min(hitDrag.start.y,pt.y);
  hitBox={x,y,w:Math.max(.5,Math.abs(pt.x-hitDrag.start.x)),h:Math.max(.5,Math.abs(pt.y-hitDrag.start.y))};paintHitbox();
 });
 const finishHitbox=e=>{
  if(!hitDrag||hitDrag.pointerId!==e.pointerId)return;
  const pt=hitPoint(e),x=Math.min(hitDrag.start.x,pt.x),y=Math.min(hitDrag.start.y,pt.y);
  const w=Math.abs(pt.x-hitDrag.start.x),h=Math.abs(pt.y-hitDrag.start.y);
  hitBox=w<1||h<1?null:{x,y,w,h};hitDrag=null;paintHitbox();
 };
 preview.addEventListener('pointerup',finishHitbox);preview.addEventListener('pointercancel',finishHitbox);
 $('#objectCreatorForm').onsubmit=async e=>{
  e.preventDefault();const f=$('#objectTexture').files?.[0];if(!f)return;
  try{
   const category=$('#objectCategory').value,image=creatorImage||await readImageData(f);
   const obj={id:'obj-'+Date.now(),name:$('#objectName').value.trim(),category,image,imageMode:$('#objectImageMode').value||'repeat',moveStep:Math.max(0.5,Number($('#objectMoveStep').value)||1),width:Math.max(1,Number($('#objectWidth').value)||1),height:Math.max(1,Number($('#objectHeight').value)||1),hitbox:hitboxEnabled&&hitBox?{...hitBox}:null};
   state.mapObjects.push(obj);store.set('mapObjects',state.mapObjects);activeTextureCategory=category;renderObjectCategories();renderObjectLibrary();renderCreatedObjects();
   e.target.reset();creatorImage=null;hitBox=null;hitboxEnabled=false;refreshCreatorPreview();$('#objectWidth').value=1;$('#objectHeight').value=1;$('#objectMoveStep').value=1;
  }catch(err){$('#createMapStatus').textContent='Falha ao importar a imagem. Tente um arquivo menor.';}
 };
 
 $('#createMapClear').onclick=()=>{if(!confirm('Limpar todos os elementos posicionados?'))return;state.placedMapObjects=[];store.set('placedMapObjects',[]);renderEditorGrid();renderPlacedObjects();};
 $('#createGridSize').oninput=renderEditorGrid;
 $('#createMapSave').onclick=()=>{
 const name=prompt('Nome deste mapa:','Mapa '+(state.mapProjects.length+1));if(!name||!name.trim())return;
 const existing=state.mapProjects.find(p=>p.name.toLowerCase()===name.trim().toLowerCase());
 const project={id:existing?existing.id:'map-'+Date.now(),name:name.trim(),placedMapObjects:JSON.parse(JSON.stringify(state.placedMapObjects)),mapObjects:JSON.parse(JSON.stringify(state.mapObjects)),gridSize:Number($('#createGridSize').value)||70,updatedAt:Date.now()};
 if(existing)Object.assign(existing,project);else state.mapProjects.push(project);
 store.set('mapProjects',state.mapProjects);store.set('mapObjects',state.mapObjects);store.set('placedMapObjects',state.placedMapObjects);$('#createMapStatus').textContent='Mapa salvo: '+project.name;
};
 $('#toggleObjectLibrary').onclick=()=>$('.editor-object-library').classList.toggle('library-collapsed');
 $('#exitEditorFullscreen').onclick=()=>navigate('inicio');
 const editorStage=$('#createMapStage'),editorWorld=$('#createMapWorld');let editorPan=null;
 const setEditorZoom=(next,anchorX=editorStage.clientWidth/2,anchorY=editorStage.clientHeight/2)=>{
  const value=Math.max(.25,Math.min(3,Math.round(next*100)/100));
  const mapX=(editorStage.scrollLeft+anchorX)/editorZoom,mapY=(editorStage.scrollTop+anchorY)/editorZoom;
  editorZoom=value;editorWorld.style.zoom=String(editorZoom);
  editorStage.scrollLeft=mapX*editorZoom-anchorX;editorStage.scrollTop=mapY*editorZoom-anchorY;
  $('#editorZoomReset').textContent=Math.round(editorZoom*100)+'%';
 };
 $('#editorZoomIn').onclick=()=>setEditorZoom(editorZoom+.1);
 $('#editorZoomOut').onclick=()=>setEditorZoom(editorZoom-.1);
 $('#editorZoomReset').onclick=()=>setEditorZoom(1);
 editorStage.addEventListener('wheel',e=>{
  e.preventDefault();const r=editorStage.getBoundingClientRect();
  setEditorZoom(editorZoom+(e.deltaY<0?.1:-.1),e.clientX-r.left,e.clientY-r.top);
 },{passive:false});
 editorStage.addEventListener('contextmenu',e=>e.preventDefault());
 editorStage.addEventListener('scroll',()=>{cancelAnimationFrame(editorViewportFrame);editorViewportFrame=requestAnimationFrame(renderPlacedObjects);},{passive:true});
 editorStage.addEventListener('pointerdown',e=>{
  const onObject=!!e.target.closest('.placed-object');
  if(e.button===2||e.button===1||(e.button===0&&(!onObject||e.shiftKey))){
   e.preventDefault();editorPan={x:e.clientX,y:e.clientY,left:editorStage.scrollLeft,top:editorStage.scrollTop,pointerId:e.pointerId,moved:false};
   editorStage.classList.add('editor-panning');
   try{editorStage.setPointerCapture(e.pointerId);}catch{}
  }
 });
 editorStage.addEventListener('pointermove',e=>{
  if(!editorPan||editorPan.pointerId!==e.pointerId)return;
  if(Math.hypot(e.clientX-editorPan.x,e.clientY-editorPan.y)>3)editorPan.moved=true;
  editorStage.scrollLeft=editorPan.left-(e.clientX-editorPan.x);
  editorStage.scrollTop=editorPan.top-(e.clientY-editorPan.y);
 });
 const stopEditorPan=e=>{if(!editorPan||e.pointerId!==editorPan.pointerId)return;const clickBlank=!editorPan.moved;editorPan=null;editorStage.classList.remove('editor-panning');if(clickBlank){state.placedMapObjects.forEach(p=>p.selected=false);editorWorld.querySelectorAll('.placed-object').forEach(n=>n.classList.remove('selected'));editorWorld.querySelectorAll('.object-context-menu').forEach(n=>n.remove());}};
 editorStage.addEventListener('pointerup',stopEditorPan);editorStage.addEventListener('pointercancel',stopEditorPan);editorStage.addEventListener('lostpointercapture',stopEditorPan);
 $('#createMapStage').addEventListener('dragover',e=>e.preventDefault());
 $('#createMapStage').addEventListener('drop',e=>{e.preventDefault();const id=e.dataTransfer.getData('text/object-id');if(!state.mapObjects.some(o=>o.id===id))return;const r=$('#createMapWorld').getBoundingClientRect(),g=Math.max(1,Number($('#createGridSize').value)||70),snap=$('#objectSnap').value;let x=(e.clientX-r.left)/editorZoom,y=(e.clientY-r.top)/editorZoom;const obj=state.mapObjects.find(o=>o.id===id),wall=obj?.category==='Paredes';let w=Math.max(1,Number(obj?.width)||1)*g,h=Math.max(1,Number(obj?.height)||1)*g;if(wall){if(w>=h)h=g;else w=g;}const snapped=snapObjectPosition(x,y,w,h,g,snap,state.placedMapObjects);x=snapped.x;y=snapped.y;const p={id:'placed-'+Date.now(),objectId:id,x,y,w,h,tileW:g,tileH:g,moveStep:obj?.moveStep||1,imageMode:obj?.imageMode||'repeat',rotation:0,selected:true,editMode:'move'};state.placedMapObjects.forEach(q=>q.selected=false);state.placedMapObjects.push(p);store.set('placedMapObjects',state.placedMapObjects);renderPlacedObjects();});
 async function buildMapImageSvg(){
  const placed=state.placedMapObjects.map(p=>({p,o:state.mapObjects.find(o=>o.id===p.objectId)})).filter(x=>x.o);
  if(!placed.length)throw new Error('Adicione elementos ao cenário antes de abrir na transmissão.');
  const baseWidth=0,baseHeight=0;
  const minX=Math.min(0,...placed.map(({p})=>Number(p.x)||0));
  const minY=Math.min(0,...placed.map(({p})=>Number(p.y)||0));
  const maxX=Math.max(baseWidth,...placed.map(({p})=>(Number(p.x)||0)+(Number(p.w)||70)),1);
  const maxY=Math.max(baseHeight,...placed.map(({p})=>(Number(p.y)||0)+(Number(p.h)||70)),1);
  const width=Math.max(1,Math.ceil(maxX-minX)),height=Math.max(1,Math.ceil(maxY-minY));
  const defs=[],items=[];
  const esc=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  placed.forEach(({p,o},i)=>{
   const x=(Number(p.x)||0)-minX,y=(Number(p.y)||0)-minY,w=Math.max(12,Number(p.w)||70),h=Math.max(12,Number(p.h)||70),rotation=Number(p.rotation)||0;
   let paint='#d7d0c4';
   if(o.image){
    if((p.imageMode||o.imageMode)==='repeat'){
     const id='map-pattern-'+i,tw=Math.max(1,Number(p.tileW)||70),th=Math.max(1,Number(p.tileH)||70);
     defs.push('<pattern id="'+id+'" patternUnits="userSpaceOnUse" width="'+tw+'" height="'+th+'"><image href="'+esc(o.image)+'" width="'+tw+'" height="'+th+'" preserveAspectRatio="none"/></pattern>');
     paint='url(#'+id+')';
    }else{
     items.push('<image href="'+esc(o.image)+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="none" transform="rotate('+rotation+' '+(x+w/2)+' '+(y+h/2)+')"/>');return;
    }
   }
   items.push('<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+paint+'" stroke="none" transform="rotate('+rotation+' '+(x+w/2)+' '+(y+h/2)+')"/>');
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'"><defs>'+defs.join('')+'</defs>'+items.join('')+'</svg>';
 }
 $('#sendMapToSession').onclick=async()=>{
  const status=$('#createMapStatus');
  try{
   status.textContent='Renderizando cenário em imagem…';
   const svg=await buildMapImageSvg();
   const choice=window.prompt('Como deseja usar a imagem do mapa?\\n1 — Abrir na transmissão sem salvar\\n2 — Salvar imagem no computador\\n3 — Nuvem (ainda não conectada)\\n\\nDigite 1, 2 ou 3:','1');
   if(choice===null){status.textContent='Operação cancelada.';return;}
   if(choice==='3'){status.textContent='Salvamento na nuvem ainda não está conectado. Escolha 1 ou 2.';window.alert('A nuvem ainda precisa de um serviço/conta conectado ao aplicativo. Nenhum arquivo foi enviado.');return;}
   if(choice!=='1'&&choice!=='2'){status.textContent='Escolha inválida.';return;}
   if(state.mapUrl&&state.mapUrl.startsWith('blob:'))URL.revokeObjectURL(state.mapUrl);
   const blob=new Blob([svg],{type:'image/svg+xml;charset=utf-8'});
   if(choice==='2'){
    const downloadUrl=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=downloadUrl;link.download='mapa-mesa-virtual.svg';document.body.appendChild(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(downloadUrl),1500);
   }
   state.mapUrl=URL.createObjectURL(blob);
   $('#mapWorld').innerHTML='<img class="map-image" src="'+state.mapUrl+'" alt="Mapa renderizado"><canvas class="vision-canvas" id="visionCanvas" aria-hidden="true"></canvas><div class="token-layer" id="tokenLayer"></div>';
   const img=$('#mapWorld .map-image');img.addEventListener('load',()=>{setupVisionCanvas();applyMapTransform();});
   status.textContent=choice==='2'?'Imagem criada, salva no computador e aberta na transmissão.':'Imagem criada e aberta na transmissão; não foi salva.';
   navigate('mapa');
  }catch(err){status.textContent=err?.message||'Não foi possível renderizar o mapa.';}
 };
 renderEditorGrid();renderPlacedObjects();
 // Transformações são feitas somente pelas alças visuais; não há atalhos de teclado.
 $('#toggleTokenPanel').onclick=()=>{const collapsed=$('#tokenSidebar').classList.toggle('panel-collapsed');$('#mapToolbar').classList.toggle('compact-tools',collapsed);};
 $('#exitMapFullscreen').onclick=()=>navigate('inicio');renderCharacterSidebar();
 $('#toggleCharacterPanel').onclick=()=>$('#characterSidebar').classList.toggle('panel-collapsed');
}

function navigate(id) {
  document.body.classList.toggle('map-fullscreen',id==='mapa');
  document.body.classList.toggle('editor-fullscreen',id==='criar-mapa');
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
function showTableDiceResult(title,results,total,modifier=0,source='Mesa',detail=''){
 const tray=$('#tableDiceTray');if(!tray)return;
 tray.classList.add('has-result');$('#tableDiceModel').textContent=results.length===1?'d20':'d'+selectedDie;
 $('#tableDiceTitle').textContent=title+' · '+total;
 $('#tableDiceDetail').textContent=(detail||results.join(' + '))+(modifier?(' '+(modifier>0?'+ ':'− ')+Math.abs(modifier)+' = '+total):'')+' · '+source;
}
$('#tableDiceClose').onclick=()=>$('#tableDiceTray').classList.remove('has-result');
$('#quickRollButton').onclick=()=>{
 const token=state.tokens.find(t=>t.id===selectedToken),ability=$('#quickRollAbility').value;
 const raw=Number(token?.sheet?.abilities?.[ability]||0),modifier=raw>=10?Math.floor((raw-10)/2):raw;
 const natural=Math.floor(Math.random()*20)+1,total=natural+modifier,expr='1d20'+(token?(modifier>=0?' + ':' − ')+Math.abs(modifier):'');
 const results=[natural];state.history.push({expr,total,results,time:Date.now()});state.history=state.history.slice(-60);store.set('history',state.history);renderHistory();
 $('#diceResult').innerHTML='<span>'+total+'</span><small>'+expr+' · natural '+natural+'</small>';
 showTableDiceResult(token?(token.name+' · '+ability):'Rolagem livre',results,total,modifier,token?'Token selecionado':'Mesa','Natural '+natural);
};
$('#rollBtn').onclick=()=>{const results=Array.from({length:quantity},()=>Math.floor(Math.random()*selectedDie)+1),total=results.reduce((a,b)=>a+b,0),expr=quantity+'d'+selectedDie;state.history.push({expr,total,results,time:Date.now()});state.history=state.history.slice(-60);store.set('history',state.history);$('#diceResult').innerHTML='<span>'+total+'</span><small>'+expr+' · '+results.join(' + ')+'</small>';renderHistory();showTableDiceResult('Rolagem livre',results,total,0,'Mesa','');};
$('#clearHistory').onclick=()=>{state.history=[];store.set('history',[]);renderHistory();};
function renderInitiative(){
 state.initiative.sort((a,b)=>(Number(b.value)||0)-(Number(a.value)||0));
 $('#initiativeList').innerHTML=state.initiative.length?state.initiative.map((p,i)=>'<div class="init-row '+(i===0?'init-current':'')+'"><span class="init-order">'+(i+1)+'</span><b>'+escapeHtml(p.name)+'</b><span class="init-value">'+p.value+'</span><button class="remove" data-remove-init="'+i+'" aria-label="Remover">×</button></div>').join(''):'<p class="empty-line">Adicione personagens e criaturas para montar a ordem.</p>';
 $('#initiativeList').querySelectorAll('[data-remove-init]').forEach(b=>b.onclick=()=>{state.initiative.splice(Number(b.dataset.removeInit),1);saveInit();});
 $('#statPlayers').textContent=state.initiative.length;
 const strip=$('#mapInitiativeStrip');if(strip)strip.innerHTML=state.initiative.length?state.initiative.map((p,i)=>'<div class="map-init-chip '+(i===0?'active':'')+'"><span>'+(i+1)+'</span><b>'+escapeHtml(p.name)+'</b><small>'+Number(p.value||0)+'</small></div>').join(''):'<span class="map-init-empty">Iniciativa aparecerá aqui</span>';
}
function saveInit(){state.initiative.sort((a,b)=>(Number(b.value)||0)-(Number(a.value)||0));store.set('initiative',state.initiative);renderInitiative();}
$('#initiativeForm').onsubmit=e=>{e.preventDefault();state.initiative.push({name:$('#participantName').value.trim(),value:Number($('#participantInit').value)});e.target.reset();saveInit();};
const initiativeTokenButton=document.createElement('button');initiativeTokenButton.type='button';initiativeTokenButton.className='btn';initiativeTokenButton.id='addSelectedTokenInitiative';initiativeTokenButton.textContent='Adicionar Token selecionado (iniciativa automática)';$('#initiativeForm').appendChild(initiativeTokenButton);
initiativeTokenButton.onclick=()=>{
 const token=state.tokens.find(t=>t.id===selectedToken);
 if(!token){alert('Selecione um Token primeiro.');return;}
 const score=Number(token.sheet?.abilities?.DEX)||0;
 const dexMod=score>=10?Math.floor((score-10)/2):score;
 const natural=Math.floor(Math.random()*20)+1,value=natural+dexMod;
 const existing=state.initiative.findIndex(p=>p.tokenId===token.id);
 const entry={name:token.name,value,tokenId:token.id,natural,dexMod};
 if(existing>=0)state.initiative[existing]=entry;else state.initiative.push(entry);
 saveInit();
 state.history.push({expr:'1d20'+(dexMod>=0?' + ':' − ')+Math.abs(dexMod)+' (Iniciativa)',total:value,results:[natural],time:Date.now(),source:token.name});
 state.history=state.history.slice(-60);store.set('history',state.history);renderHistory();
};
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
function showEmptyMap(){
 if(state.mapUrl&&state.mapUrl.startsWith('blob:'))URL.revokeObjectURL(state.mapUrl);state.mapUrl=null;rulerPoints=[];rulerPreview=null;rulerDrawing=false;
 $('#mapWorld').innerHTML='<div class="map-empty map-empty-select"><span>▧</span><b>Nenhum mapa selecionado</b><small>Clique aqui para escolher um mapa criado.</small><button class="btn btn-gold" id="chooseMapButton" type="button">Escolher mapa</button></div>';
 zoom=100;panX=0;panY=0;applyMapTransform();
}
$('#mapClear').onclick=showEmptyMap;
function openMapPicker(){
 if(mapMode!=='master')return;
 const d=document.createElement('dialog');d.className='map-picker-dialog';
 d.innerHTML='<div class="map-picker-head"><div><small>MAPAS CRIADOS</small><h2>Escolher mapa</h2></div><button class="token-sheet-close" type="button">×</button></div><div class="map-picker-list"></div>';
 const list=d.querySelector('.map-picker-list');
 list.innerHTML=state.mapProjects.length?state.mapProjects.map(p=>'<button class="map-picker-item" data-map-id="'+escapeHtml(p.id)+'"><span>▧</span><b>'+escapeHtml(p.name)+'</b><small>'+new Date(p.updatedAt||Date.now()).toLocaleDateString()+'</small></button>').join(''):'<p class="empty-line">Nenhum projeto salvo ainda. Crie um mapa e use “Salvar projeto”.</p>';
 d.querySelector('.token-sheet-close').onclick=()=>d.close();
 list.querySelectorAll('[data-map-id]').forEach(btn=>btn.onclick=async()=>{
  const p=state.mapProjects.find(x=>x.id===btn.dataset.mapId);if(!p)return;
  const old={objects:state.mapObjects,placed:state.placedMapObjects};
  state.mapObjects=p.mapObjects||old.objects;state.placedMapObjects=p.placedMapObjects||[];
  try{
   const svg=await buildMapImageSvg(),blob=new Blob([svg],{type:'image/svg+xml'});if(state.mapUrl&&state.mapUrl.startsWith('blob:'))URL.revokeObjectURL(state.mapUrl);state.mapUrl=URL.createObjectURL(blob);
   $('#mapWorld').innerHTML='<img class="map-image" src="'+state.mapUrl+'" alt="'+escapeHtml(p.name)+'"><canvas class="vision-canvas" id="visionCanvas" aria-hidden="true"></canvas><div class="token-layer" id="tokenLayer"></div>';
   $('#mapWorld .map-image').addEventListener('load',()=>{setupVisionCanvas();applyMapTransform();});$('#mapOnlineStatus').textContent='Mapa: '+p.name;d.close();
  }catch(err){state.mapObjects=old.objects;state.placedMapObjects=old.placed;alert(err.message||'Não foi possível abrir o mapa.');}
 });
 d.addEventListener('click',e=>{if(e.target===d)d.close();});document.body.appendChild(d);d.showModal();
}
$('#mapStage').addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('text/token-id')){e.preventDefault();e.dataTransfer.dropEffect='copy';}});
$('#mapStage').addEventListener('drop',e=>{
 const id=e.dataTransfer.getData('text/token-id');if(!id)return;e.preventDefault();
 const source=state.tokens.find(t=>t.id===id);if(!source)return;
 const rect=world.getBoundingClientRect(),scale=zoom/100;
 const x=Math.max(0,(e.clientX-rect.left)/scale),y=Math.max(0,(e.clientY-rect.top)/scale);
 const copy={...source,id:'token-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),x,y,onMap:true,stealth:true,sheet:JSON.parse(JSON.stringify(source.sheet||{}))};
 state.tokens.push(copy);selectedToken=copy.id;store.set('mapTokens',state.tokens);renderTransferCharacters();renderTokenLists();renderMapTokens();renderCharacterSidebar();
});
$('#mapStage').addEventListener('click',e=>{if(!$('#mapWorld .map-image')&&e.target.closest('.map-empty'))openMapPicker();});

let zoom=100,panX=0,panY=0,drag=null;
const stage=$('#mapStage'),world=$('#mapWorld'),zoomInput=$('#zoomValue');
function applyMapTransform(){
  world.style.transform=`translate(calc(-50% + ${panX}px),calc(-50% + ${panY}px)) scale(${zoom/100})`;
  stage.style.setProperty('--grid-size',`${Math.max(1,Number($("#gridSize").value)||70)}px`);
  stage.style.setProperty('--grid-opacity',Number($('#gridOpacity').value)/100);
  stage.style.setProperty('--grid-color',$('#gridColor').value);
  stage.style.setProperty('--map-zoom',String(zoom/100));
  stage.style.setProperty('--map-pan-x',panX+'px');
  stage.style.setProperty('--map-pan-y',panY+'px');
  stage.classList.toggle('grid-on',Number($('#gridSize').value)>0);
  zoomInput.value=String(zoom);
}
function setZoom(v){zoom=Math.max(10,Math.min(1000,Math.round(Number(v)||100)));applyMapTransform();}
$('#zoomOut').onclick=()=>setZoom(zoom-10);$('#zoomIn').onclick=()=>setZoom(zoom+10);
$('#zoomStep10').onclick=()=>setZoom(zoom+10);$('#zoomStep50').onclick=()=>setZoom(zoom+50);
$('#zoomReset').onclick=()=>{panX=0;panY=0;setZoom(100);};
zoomInput.onchange=()=>setZoom(zoomInput.value);
['gridSize','gridOpacity','gridColor'].forEach(id=>$('#'+id).addEventListener('input',()=>{applyMapTransform();renderVision();}));
stage.addEventListener('wheel',e=>{e.preventDefault();if(mapMode==='master')setZoom(zoom+(e.deltaY<0?10:-10));},{passive:false});
stage.addEventListener('contextmenu',e=>e.preventDefault());

let mapTool='pan', wallStart=null, wallPreview=null;
let rulerPreview=null,rulerStart=null,rulerDrawing=false;
const wallTool=$('#wallTool'),lightTool=$('#lightTool'),circleTool=$('#areaCircleTool'),coneTool=$('#areaConeTool'),lineTool=$('#areaLineTool'),visionMode=$('#visionMode');
function setMapTool(tool){
  mapTool=mapTool===tool?'pan':tool;
  wallTool.classList.toggle('tool-active',mapTool==='wall');
  lightTool.classList.toggle('tool-active',mapTool==='light');
  circleTool.classList.toggle('tool-active',mapTool==='circle');
  coneTool.classList.toggle('tool-active',mapTool==='cone');
  lineTool.classList.toggle('tool-active',mapTool==='line');
  stage.classList.toggle('wall-cursor',mapTool==='wall');
  stage.classList.toggle('light-cursor',mapTool==='light');
  stage.classList.toggle('ruler-cursor',['circle','cone','line'].includes(mapTool));
}
wallTool.onclick=()=>setMapTool('wall');
lightTool.onclick=()=>setMapTool('light');
circleTool.onclick=()=>setMapTool('circle');
coneTool.onclick=()=>setMapTool('cone');
lineTool.onclick=()=>setMapTool('line');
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
 if(!rulerDrawing||!rulerStart||!rulerPreview)return;
 const ns='http://www.w3.org/2000/svg',a=rulerStart,b=rulerPreview,cell=Math.max(1,Number($('#gridSize').value)||70);
 const make=(tag,attrs)=>{const el=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,String(v)));svg.appendChild(el);return el;};
 const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy),angle=Math.atan2(dy,dx),label=(dist/cell).toFixed(1)+' m';
 const common={fill:'rgba(217,185,110,.22)',stroke:'#f2d58e','stroke-width':Math.max(2,cell*.035),'stroke-linejoin':'round'};
 if(mapTool==='circle'){
  make('circle',{cx:a.x,cy:a.y,r:dist,...common});
 }else if(mapTool==='cone'){
  const spread=Math.PI/6,reach=dist;
  const p1={x:a.x+Math.cos(angle-spread)*reach,y:a.y+Math.sin(angle-spread)*reach};
  const p2={x:a.x+Math.cos(angle+spread)*reach,y:a.y+Math.sin(angle+spread)*reach};
  make('path',{d:'M '+a.x+' '+a.y+' L '+p1.x+' '+p1.y+' A '+reach+' '+reach+' 0 0 1 '+p2.x+' '+p2.y+' Z',...common});
 }else{
  make('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:'#f2d58e','stroke-width':Math.max(3,cell*.045),'stroke-linecap':'round'});
  make('circle',{cx:b.x,cy:b.y,r:Math.max(3,cell*.075),fill:'#f2d58e',stroke:'#21190e','stroke-width':2});
 }
 make('circle',{cx:a.x,cy:a.y,r:Math.max(4,cell*.08),fill:'#f2d58e',stroke:'#21190e','stroke-width':2});
 const tx=(a.x+b.x)/2,ty=(a.y+b.y)/2-Math.max(10,cell*.14);
 const text=make('text',{x:tx,y:ty,fill:'#fff2c9','font-size':Math.max(13,cell*.18),'font-family':'Arial,sans-serif','font-weight':'700','text-anchor':'middle','paint-order':'stroke','stroke':'#17130f','stroke-width':Math.max(3,cell*.06),'stroke-linejoin':'round'});
 text.textContent=label;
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
 // A prévia não aplica uma máscara sobre a imagem achatada do mapa:
 // isso apagava o cenário inteiro quando não havia fontes de visão.
 if(visionMode.value==='players'||mapMode==='player')return;
 state.walls.forEach(r=>{ctx.fillStyle='rgba(180,55,55,.22)';ctx.strokeStyle='#e46a62';ctx.lineWidth=Math.max(2,w/700);ctx.fillRect(r.x,r.y,r.w,r.h);ctx.strokeRect(r.x,r.y,r.w,r.h);});
 state.lights.forEach(l=>{ctx.beginPath();ctx.arc(l.x,l.y,Math.max(5,w/180),0,Math.PI*2);ctx.fillStyle='#f2ce75';ctx.fill();ctx.strokeStyle='#5a3e16';ctx.lineWidth=2;ctx.stroke();});
 if(wallPreview){ctx.fillStyle='rgba(220,90,75,.2)';ctx.strokeStyle='#f08b7f';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.fillRect(wallPreview.x,wallPreview.y,wallPreview.w,wallPreview.h);ctx.strokeRect(wallPreview.x,wallPreview.y,wallPreview.w,wallPreview.h);ctx.setLineDash([]);}
}
function mapPoint(e){
  const rect=world.getBoundingClientRect(),scale=zoom/100,img=$('#mapWorld .map-image');
  return {x:Math.max(0,Math.min(img.naturalWidth,(e.clientX-rect.left)/scale)),y:Math.max(0,Math.min(img.naturalHeight,(e.clientY-rect.top)/scale))};
}
stage.addEventListener('pointerdown',e=>{
  if(e.button!==0||!$('#mapWorld .map-image'))return;
  if(mapMode==='player'&&selectedToken){e.preventDefault();const p=mapPoint(e);const token=state.tokens.find(t=>t.id===selectedToken);if(token&&!token.stealth){token.x=p.x;token.y=p.y;store.set('mapTokens',state.tokens);renderMapTokens();}return;}
  if(mapMode==='player'||mapTool==='pan')return;
  e.preventDefault();stage.setPointerCapture(e.pointerId);
  const p=mapPoint(e);
  if(mapTool==='wall'){wallStart=p;wallPreview={x:p.x,y:p.y,w:0,h:0};renderVision();}
  else if(mapTool==='light'){state.lights.push({x:p.x,y:p.y});store.set('mapLights',state.lights);renderVision();setMapTool('pan');}
  else if(['circle','cone','line'].includes(mapTool)){rulerStart=p;rulerPreview=p;rulerDrawing=true;renderRuler();}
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
function finishRuler(){if(!rulerDrawing)return;rulerDrawing=false;rulerPreview=null;rulerStart=null;renderRuler();}
stage.addEventListener('pointerup',e=>{finishWall();finishRuler();});
stage.addEventListener('pointercancel',e=>{finishWall();finishRuler(e);});
stage.addEventListener('pointerdown',e=>{
  const panButton=e.button===1||e.button===2;
  const blankLeft=e.button===0&&mapTool==='pan'&&!e.target.closest('.map-token,button,input,select,label');
  if(mapMode!=='master'||(!panButton&&!blankLeft))return;
  e.preventDefault();
  drag={x:e.clientX,y:e.clientY,px:panX,py:panY,pointerId:e.pointerId};
  try{stage.setPointerCapture(e.pointerId);}catch{}
});
stage.addEventListener('pointermove',e=>{
  if(!drag||drag.pointerId!==e.pointerId||mapMode!=='master')return;
  panX=drag.px+e.clientX-drag.x;panY=drag.py+e.clientY-drag.y;applyMapTransform();
});
const stopMapPan=e=>{if(!drag||(e.pointerId!==undefined&&drag.pointerId!==e.pointerId))return;drag=null;};
stage.addEventListener('pointerup',stopMapPan);stage.addEventListener('pointercancel',stopMapPan);stage.addEventListener('lostpointercapture',stopMapPan);
applyMapTransform();
renderObjectCategories();renderObjectLibrary();renderCreatedObjects();initMapCreation();setMapMode('master');
renderDice();renderHistory();renderInitiative();renderEncounters();
initExtras();

const entryGate=document.createElement('section');
entryGate.id='entryGate';entryGate.className='entry-gate';
entryGate.innerHTML=`
 <div class="entry-card">
  <div class="eyebrow">MESA VIRTUAL DO MESTRE</div><h1 id="entryTitle">Como deseja entrar?</h1>
  <p class="muted" id="entryDescription">Escolha uma área para continuar.</p>
  <div class="entry-actions" id="entryHome">
   <button class="entry-option" id="entrySheets"><span>▣</span><b>Fichas</b><small>Abrir o arquivo de fichas pessoais.</small></button>
   <button class="entry-option" id="entryPlayer"><span>♟</span><b>Entrar como Jogador</b><small>Informar o código de uma campanha.</small></button>
   <button class="entry-option" id="entryMaster"><span>✦</span><b>Entrar como Mestre</b><small>Criar uma campanha.</small></button>
  </div>
  <form id="playerEntryForm" class="entry-form" hidden>
   <label>Código da campanha<input id="playerCampaignCode" autocomplete="off" placeholder="Digite o código recebido"></label>
   <p class="entry-warning">A entrada por código depende do serviço online, que será desenvolvido depois da estrutura local.</p>
   <div class="entry-buttons"><button class="btn" type="button" data-entry-back>Voltar</button><button class="btn btn-gold" type="submit">Continuar</button></div>
  </form>
  <form id="masterEntryForm" class="entry-form" hidden>
   <label>Nome da campanha<input id="newCampaignName" maxlength="80" required placeholder="Nome da campanha"></label>
   <label>Tema / ambientação<input id="newCampaignTheme" maxlength="100" placeholder="Fantasia sombria, exploração, horror..."></label>
   <label>Descrição (opcional)<textarea id="newCampaignDescription" rows="3" placeholder="Resumo da campanha"></textarea></label>
   <div class="entry-buttons"><button class="btn" type="button" data-entry-back>Voltar</button><button class="btn btn-gold" type="submit">Criar campanha local</button></div>
  </form>
  <div id="entryNotice" class="entry-notice" hidden></div>
 </div>`;
$('#app').prepend(entryGate);
const showEntryPanel=(panel,title,description)=>{
 $('#entryHome').hidden=panel!=='home';$('#playerEntryForm').hidden=panel!=='player';$('#masterEntryForm').hidden=panel!=='master';
 $('#entryTitle').textContent=title;$('#entryDescription').textContent=description;$('#entryNotice').hidden=true;
};
const closeEntryGate=()=>entryGate.classList.add('is-hidden');
const openEntryGate=()=>{entryGate.classList.remove('is-hidden');showEntryPanel('home','Como deseja entrar?','Escolha uma área para continuar.');};
$('#entrySheets').onclick=()=>{closeEntryGate();navigate('fichas');};
$('#entryPlayer').onclick=()=>showEntryPanel('player','Entrar como Jogador','Informe o código fornecido pelo Mestre.');
$('#entryMaster').onclick=()=>showEntryPanel('master','Criar campanha','Configure os dados iniciais da campanha.');
entryGate.querySelectorAll('[data-entry-back]').forEach(b=>b.onclick=()=>showEntryPanel('home','Como deseja entrar?','Escolha uma área para continuar.'));
$('#playerEntryForm').onsubmit=e=>{e.preventDefault();const code=$('#playerCampaignCode').value.trim();if(!code)return;$('#entryNotice').hidden=false;$('#entryNotice').textContent='O código foi informado, mas a conexão entre dispositivos ainda não está ativa. Nenhuma campanha fictícia foi criada.';};
$('#masterEntryForm').onsubmit=e=>{
 e.preventDefault();
 const campaign=createCampaignRecord({name:$('#newCampaignName').value.trim(),theme:$('#newCampaignTheme').value.trim(),description:$('#newCampaignDescription').value.trim()});
 state.workspace.campaigns.push(campaign);state.workspace.activeCampaignId=campaign.id;store.set('workspace',state.workspace);
 closeEntryGate();navigate('inicio');renderCampaignPlayers();$('#sessionStatus').textContent=campaign.name;
};
$('#backToStartFromSheets').onclick=openEntryGate;
$('#backToStartFromPlayers').onclick=openEntryGate;
function renderCampaignPlayers(){
 const panel=$('#campaignPlayersPanel');if(!panel)return;
 const campaign=state.workspace.campaigns.find(c=>c.id===state.workspace.activeCampaignId);
 if(!campaign){panel.innerHTML='<p class="empty-line">Nenhuma campanha local selecionada.</p>';return;}
 const members=campaign.members.filter(m=>m.role==='player'&&m.status!=='removed');
 panel.innerHTML='<div class="campaign-summary"><b>'+escapeHtml(campaign.name)+'</b><small>'+escapeHtml(campaign.theme||'Tema não definido')+'</small></div>'+
 (members.length?members.map(m=>'<div class="campaign-player-row"><span><b>'+escapeHtml(m.displayName)+'</b><small>Ficha vinculada: '+escapeHtml(m.characterName||'Ainda não vinculada')+'</small></span><em>Presença online indisponível nesta versão</em></div>').join(''):'<p class="empty-line">Nenhum jogador foi vinculado a esta campanha ainda.</p>');
}
renderCampaignPlayers();

function currentCharacterPayload(token){return {format:'MVM-CHARACTER',version:1,exportedAt:new Date().toISOString(),character:{id:token.id,name:token.name,type:token.type||'npc',image:token.image||'',ac:Number(token.ac)||10,hp:Number(token.hp)||0,maxHP:Number(token.maxHP)||0,initiative:Number(token.initiative)||0,category:token.category||'',darkVision:Number(token.darkVision)||0,stealth:!!token.stealth,sheet:token.sheet||{},sourceSheet:token.sourceSheet||null}};}
function bytesToBase64(bytes){let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');}
function base64ToBytes(value){const b64=value.replace(/-/g,'+').replace(/_/g,'/');const binary=atob(b64+'='.repeat((4-b64.length%4)%4));return Uint8Array.from(binary,c=>c.charCodeAt(0));}
async function encodeCharacterPackage(payload){const bytes=new TextEncoder().encode(JSON.stringify(payload));if(typeof CompressionStream==='function'){const stream=new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));return 'MVM1.'+bytesToBase64(new Uint8Array(await new Response(stream).arrayBuffer()));}return 'MVM1J.'+bytesToBase64(bytes);}
async function decodeCharacterPackage(code){const [kind,data]=String(code||'').trim().split('.',2);if(!data)throw new Error('Pacote inválido.');let bytes=base64ToBytes(data);if(kind==='MVM1'){if(typeof DecompressionStream!=='function')throw new Error('Este navegador não consegue descompactar o pacote.');const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));bytes=new Uint8Array(await new Response(stream).arrayBuffer());}else if(kind!=='MVM1J')throw new Error('Formato de pacote não reconhecido.');const payload=JSON.parse(new TextDecoder().decode(bytes));if(payload?.format!=='MVM-CHARACTER'||!payload.character?.name)throw new Error('O pacote não contém uma ficha válida.');return payload;}
function renderTransferCharacters(){const select=$('#transferCharacterSelect');if(!select)return;const current=select.value;select.innerHTML='<option value="">Selecione um Token</option>'+state.tokens.map(t=>'<option value="'+escapeHtml(t.id)+'">'+escapeHtml(t.name||'Sem nome')+' ('+(t.type==='npc'?'NPC':'Jogador')+')</option>').join('');if(state.tokens.some(t=>t.id===current))select.value=current;else if(selectedToken)select.value=selectedToken;}
function saveCharacterToken(token){const i=state.tokens.findIndex(t=>t.id===token.id);if(i>=0)state.tokens[i]={...state.tokens[i],...token};else state.tokens.push(token);store.set('mapTokens',state.tokens);renderTokenLists();renderMapTokens();renderTransferCharacters();renderCampaignPlayers();}
function applyImportedCharacter(payload){const c=payload.character;const token={id:'token-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),name:String(c.name).slice(0,80),type:c.type==='player'?'player':'npc',image:c.image||'',ac:Number(c.ac)||10,hp:Number(c.hp)||0,maxHP:Number(c.maxHP)||Number(c.hp)||0,initiative:Number(c.initiative)||0,category:String(c.category||''),darkVision:Number(c.darkVision)||0,stealth:true,onMap:false,x:0,y:0,sheet:c.sheet||{abilities:{STR:0,DEX:0,CON:0,INT:0,WIS:0,CHA:0},skills:{},proficiencyBonus:2},sourceSheet:c.sourceSheet||null};saveCharacterToken(token);selectedToken=token.id;renderCharacterSidebar();return token;}
$('#generateShortCharacterCode').onclick=()=>{const token=state.tokens.find(t=>t.id===$('#transferCharacterSelect').value);if(!token){$('#characterTransferStatus').textContent='Selecione um personagem primeiro.';return;}const codes=store.get('shortCharacterCodes',{});let code;do{code=String(Math.floor(100000+Math.random()*900000));}while(codes[code]);codes[code]={payload:currentCharacterPayload(token),createdAt:new Date().toISOString(),scope:'this-device-only'};store.set('shortCharacterCodes',codes);$('#shortCharacterCodeResult').hidden=false;$('#shortCharacterCodeResult').textContent='Código local: '+code;$('#characterTransferStatus').textContent='Este número encontra a ficha somente neste navegador/dispositivo. Para compartilhar com outra pessoa sem internet, gere e envie o pacote compactado.';};
$('#exportCharacterPackage').onclick=async()=>{const token=state.tokens.find(t=>t.id===$('#transferCharacterSelect').value);if(!token){$('#characterTransferStatus').textContent='Selecione um personagem primeiro.';return;}try{const code=await encodeCharacterPackage(currentCharacterPayload(token));$('#characterTransferText').value=code;$('#characterTransferStatus').textContent='Pacote gerado ('+code.length+' caracteres). Copie e envie ao destinatário.';}catch(err){$('#characterTransferStatus').textContent=err.message||'Falha ao gerar pacote.';}};
$('#copyCharacterPackage').onclick=async()=>{const text=$('#characterTransferText').value.trim();if(!text)return;try{await navigator.clipboard.writeText(text);$('#characterTransferStatus').textContent='Pacote copiado.';}catch{$('#characterTransferStatus').textContent='Não foi possível copiar automaticamente. Selecione e copie o texto.';}};
$('#importCharacterPackage').onclick=async()=>{const raw=$('#characterTransferText').value.trim();if(!raw)return;try{const payload=await decodeCharacterPackage(raw);const token=applyImportedCharacter(payload);$('#characterTransferStatus').textContent='Personagem '+token.name+' importado e adicionado à lista de Tokens. Revise os dados antes de usar.';}catch(err){const code=raw.match(/^\d{6}$/)?.[0];if(code){const record=store.get('shortCharacterCodes',{})[code];if(record?.payload){const token=applyImportedCharacter(record.payload);$('#characterTransferStatus').textContent='Personagem '+token.name+' recuperado neste dispositivo.';return;}}$('#characterTransferStatus').textContent=err.message||'Não foi possível importar o pacote.';}};
renderTransferCharacters();

// Ponte com a ficha HTML original. Como o iframe e a Mesa usam a mesma origem,
// ambos compartilham o armazenamento local original (ficha-dnd-*), sem conversão destrutiva.
const originalSheetFrame=$('#originalSheetFrame');
const originalSheetSelect=$('#originalSheetSelect');
const originalSheetStatus=$('#originalSheetStatus');
function readOriginalSheets(){
  try{
    const ids=JSON.parse(localStorage.getItem('ficha-dnd-idx')||'[]');
    return ids.map(id=>({id,data:JSON.parse(localStorage.getItem('ficha-dnd-'+id)||'null')})).filter(x=>x.data&&typeof x.data==='object');
  }catch(error){console.warn('Não foi possível ler as fichas originais:',error);return [];}
}
function refreshOriginalSheetList(){
  if(!originalSheetSelect)return;
  const previous=originalSheetSelect.value;
  const sheets=readOriginalSheets();
  originalSheetSelect.innerHTML='<option value="">Selecione uma ficha</option>'+sheets.map(x=>'<option value="'+escapeHtml(x.id)+'">'+escapeHtml(x.data.nome||x.data.personagem||'Ficha sem nome')+'</option>').join('');
  if(sheets.some(x=>x.id===previous))originalSheetSelect.value=previous;
  if(originalSheetStatus)originalSheetStatus.textContent=sheets.length?sheets.length+' ficha(s) encontrada(s) neste navegador.':'Nenhuma ficha salva ainda. Crie ou abra uma ficha no painel acima.';
}
if(originalSheetFrame){
  originalSheetFrame.addEventListener('load',()=>{refreshOriginalSheetList();if(originalSheetStatus)originalSheetStatus.textContent='Ficha D&D original carregada dentro da Mesa. Os dados são compartilhados pela mesma origem.';});
}
$('#importOriginalSheet')?.addEventListener('click',()=>{
  const id=originalSheetSelect?.value;
  if(!id){if(originalSheetStatus)originalSheetStatus.textContent='Selecione uma ficha para importar.';return;}
  try{
    const c=JSON.parse(localStorage.getItem('ficha-dnd-'+id)||'null');
    if(!c)throw new Error('A ficha selecionada não foi encontrada.');
    const abilities={STR:Number(c.FOR)||10,DEX:Number(c.AGI)||10,CON:Number(c.CON)||10,INT:Number(c.INT)||10,WIS:Number(c.SAB)||10,CHA:Number(c.CAR)||10};
    const hp=Number(c.pv)||0,maxHP=Number(c.pvmax)||hp;
    const token=applyImportedCharacter({format:'MVM-CHARACTER',version:1,character:{
      name:String(c.nome||c.personagem||'Personagem importado'),type:'player',image:String(c.imagem||''),ac:Number(c.ac)||10,hp,maxHP,
      category:String(c.pasta||c.categoria||c.grupo||''),initiative:0,darkVision:0,
      sheet:{level:Number(c.nv)||1,abilities,skills:{},proficiencyBonus:2,sourceSkills:c.pericias||{}},
      sourceSheet:{format:'FichaD&D original',storageKey:'ficha-dnd-'+id,originalData:c}
    }});
    if(originalSheetStatus)originalSheetStatus.textContent='“'+token.name+'” foi importado como Token. A ficha original não foi alterada.';
  }catch(error){if(originalSheetStatus)originalSheetStatus.textContent=error.message||'Falha ao importar a ficha.';}
});
window.addEventListener('storage',e=>{if(e.key==='ficha-dnd-idx'||e.key?.startsWith('ficha-dnd-'))refreshOriginalSheetList();});

$('#visionPreviewToggle').onclick=()=>{visionMode.value=visionMode.value==='players'?'master':'players';$('#visionPreviewToggle').textContent=visionMode.value==='players'?'◉ Visão: Jogadores':'◉ Visão: Mestre';renderVision();};