# Roadmap — Mesa Virtual do Mestre

O escopo completo e as regras consolidadas estão em [REQUIREMENTS.md](./REQUIREMENTS.md). Este roadmap separa entregas reais de funcionalidades ainda planejadas.

## Fase 0 — auditoria e correções do protótipo
- [x] Preservar o HTML original da ficha.
- [x] Consolidar pedidos, correções, exclusões e pendências em REQUIREMENTS.md.
- [x] Remover texturas ilustrativas das demais categorias; manter somente exemplos de chão na biblioteca inicial.
- [x] Mover a importação de imagens para o fluxo de criação de objetos.
- [ ] Remover o cadastro independente de Tokens; substituir por personagem/ficha com Token vinculado.
- [~] Registros antigos sem estado de furtividade passam a iniciar ocultos; criação de Tokens novos aguarda o fluxo integrado de personagem/ficha.
- [x] Colocar gerenciamento dos registros de Tokens no painel do Mestre, separado da prévia do jogador.
- [ ] Corrigir e testar a régua em PC e celular.
- [~] O Criador de Objetos já permite selecionar um retângulo de hitbox por arrasto e salvar percentuais; conectar essas hitboxes ao cálculo de visão/iluminação ainda está pendente.
- [ ] Testes visuais e funcionais do protótipo em navegadores desktop e móveis.

## Fase 1 — estrutura de criação e mapa
- [x] Separar Criador de Objetos e Editor de Mapas em painéis próprios.
- [x] Categorias de objetos; somente chãos com elementos iniciais, demais categorias vazias.
- [ ] Criar paredes como objetos finos/alongados e configurar hitbox no criador.
- [~] Arrastar itens para a área de criação com tamanho inicial de 1 quadrado; redimensionamento ainda rudimentar.
- [ ] Modos Travado e Livre para objetos/chãos.
- [ ] Camadas, bloqueio, rotação, duplicação, exclusão e desfazer/refazer.
- [ ] Salvar/reabrir projetos editáveis, importar/exportar projetos e imagens-base.
- [ ] Manter a versão anterior de cada mapa por 24 horas após salvar; depois, apagar automaticamente no servidor, somente após confirmar o novo save.

## Fase 2 — personagens, fichas e Tokens
- [ ] Integrar a ficha original preservando integralmente seu layout e funcionamento.
- [ ] Criar personagens e associar ficha; gerar/configurar Token vinculado.
- [ ] Criaturas/NPCs com ficha própria.
- [ ] Formatos circular, quadrado e hexagonal.
- [ ] Imagens e opções de personalização; adicionar bordas somente após o usuário enviar imagens.
- [ ] Tokens novos furtivos; mestre revela e controla visibilidade.
- [ ] Arrastar Tokens da lista para o mapa.
- [ ] Movimento próprio de Tokens, trajetória/medição e permissões.

## Fase 3 — visão e iluminação
- [ ] Hitboxes configuradas nos objetos no Criador de Objetos.
- [ ] Bloqueio de visão e luz por paredes.
- [ ] Escuridão simples baseada em grade, mapa ainda reconhecível.
- [ ] Visão individual autorizada no servidor.

## Fase 4 — mesa online
- [ ] Autenticação Google e e-mail/senha.
- [ ] Campanhas, salas e convites por código.
- [ ] Papéis Mestre/Jogador e políticas de acesso no servidor.
- [ ] Sincronização em tempo real de mapa, Tokens, dados, combate e notas.
- [ ] Armazenamento local/nuvem e sincronização de fichas entre dispositivos.

## Fase 5 — áudio e transmissão
- [ ] Persistência de áudio próprio/licenciado.
- [ ] Reprodução sincronizada por sala e controles individuais.
- [ ] Compartilhamento de tela, câmera, microfone e áudio do sistema.
- [ ] Avaliar integração com OBS e infraestrutura WebRTC/SFU.

## Fase 6 — aplicativo Android
- [ ] Empacotar com Capacitor após estabilizar a versão web.
- [ ] Testar permissões, desempenho, reconexão e preservação dos dados.

## Atualização da interface de criação (27/12/2026)

- A navegação agora separa **Criação de mapas** de **Transmissão do mapa**.
- A criação tem menu lateral, Editor do Mapa, Criador de Objetos, categorias e biblioteca.
- Imagens são importadas ao criar um objeto; as categorias não relacionadas a chão começam vazias.
- Itens podem ser arrastados da biblioteca para a área de criação e movidos; itens podem ser redimensionados pela alça do navegador; posições e dimensões são persistidas localmente.
- A imagem-base e os dados dos itens/posições são guardados no armazenamento local do navegador.
- A ação de abrir na transmissão carrega a imagem-base, mas ainda não compõe os objetos posicionados no mapa final.
- A ficha original não foi alterada. O formulário de Token independente foi retirado da interface; a integração de personagem/ficha ainda precisa ser implementada. Registros antigos sem campo de furtividade são migrados como furtivos; o Mestre pode revelar/ocultar no painel.
- O painel do Mestre mostra registros furtivos e permite revelar/ocultar; registros legados sem propriedade de furtividade passam a ser furtivos por padrão. A prévia do jogador filtra esses registros.
- **Validação realizada:** sintaxe de `src/main.js` validada. **Não realizado:** teste visual/funcional em navegador, mobile, persistência com arquivos grandes ou transmissão online.

## Estado técnico atual
A aplicação ainda é um protótipo local Vite. Não existem contas, salas online, sincronização real, permissões seguras, transmissão WebRTC ou APK. Consulte REQUIREMENTS.md para a lista detalhada de requisitos, divergências e decisões pendentes.


## Requisitos adicionados em 27/12/2026 — interface e imagens
- [ ] Fazer a Transmissão do Mapa ocupar a tela útil inteira; mover controles e painéis para sobreposições flutuantes/recolhíveis.
- [ ] Aplicar área de trabalho ampla também ao Editor de Mapas, com biblioteca e ferramentas recolhíveis.
- [ ] Redimensionamento por alças em quatro lados e quatro cantos, com largura/altura independentes e opção de manter proporção.
- [ ] Oferecer modo Repetir (Tile) ou Esticar (Stretch) por imagem/objeto, salvando a escolha no projeto.
- [ ] Inserir cada imagem/objeto inicialmente com 1 m × 1 m, convertido pela escala da grade; permitir redimensionamento posterior livre.
- [ ] Testar todas essas interações com mouse e toque em PC e celular.

**Importante:** estes itens foram consolidados como requisitos nesta atualização; não estão implementados nem testados no navegador apenas por constarem neste documento.


## Decisões de nuvem adicionadas em 27/12/2026
- [ ] Criar projeto Supabase e configurar variáveis públicas do cliente.
- [ ] Criar schema de campanhas, membros, fichas, mapas, assets e snapshots temporários.
- [ ] Configurar autenticação, RLS e permissões Mestre/Jogador.
- [ ] Implementar payload JSON normalizado e comprimido para transferência pela Web.
- [ ] Implementar saves privados e preferências de compartilhamento: todas, uma, selecionadas ou nenhuma campanha.
- [ ] Integrar a ficha original por adaptador; Mestre pode editar ficha mesmo com jogador offline.
- [ ] Implementar salvamento transacional: versão nova confirmada antes de substituir a atual.
- [ ] Manter snapshots anteriores por 24 horas e executar limpeza automática agendada no servidor.
- [ ] Migrar dados do localStorage uma única vez; só desativar persistência local depois de confirmar a importação na nuvem.
- [ ] Validar o plano gratuito com uso real; grupo inicial estimado em 9 pessoas e 4 sessões mensais.

**Não implementado ainda:** backend, autenticação, sincronização, RLS e rotina de limpeza. As caixas acima representam trabalho pendente, não funcionalidades prontas.


## Interface da Mesa do Mestre e do Jogador — referência de 27/12/2026
- [ ] Desktop Mestre: organizar tela em painel esquerdo de busca/categorias/lista de Tokens, mapa central dominante e painel direito de personagens com PV/CA e acesso à ficha.
- [ ] Permitir arrastar Tokens do catálogo esquerdo para o mapa; Mestre enxerga e gerencia todos os Tokens, inclusive furtivos.
- [ ] Adicionar busca por nome e filtro por categoria no catálogo de Tokens.
- [ ] Abrir ficha completa pelo menu contextual (botão direito no PC; toque prolongado/menu explícito no celular).
- [ ] Exibir PV como barra proporcional aos PV atuais/máximos e CA somente como número; integrar ambos à ficha.
- [ ] Exibir resistências, vulnerabilidades e imunidades em detalhes expansíveis nos cartões dos personagens.
- [ ] Exibir iniciativa em faixa inferior, destacando quem age primeiro.
- [ ] Visão Jogador: mostrar mapa, próprio personagem e iniciativa permitida; ocultar fichas alheias e dados privados também no servidor.
- [ ] Painéis recolhíveis/expansíveis no desktop; mapa cresce quando painéis são recolhidos.
- [ ] Mobile: mapa maximizado por padrão; listas e iniciativa em gavetas/overlays recolhíveis, sem três colunas simultâneas.
- [ ] Oferecer equivalentes por toque para menu contextual e detalhes que no PC usam botão direito/hover.
- [ ] Testar responsividade em telas pequenas e grandes; garantir que abrir painéis não encolha permanentemente o mapa.

**Referência:** imagem de interface enviada pelo usuário em 27/12/2026. Trata-se de orientação visual aproximada; não está implementada nem validada no navegador.


## Complementos da Mesa — iniciativa e mapa não selecionado
- [ ] Exibir a iniciativa na faixa/painel da Mesa para Mestre e participantes autorizados.
- [ ] Atualizar visualmente a ordem imediatamente quando o Mestre definir, alterar ou reorganizar a iniciativa, sem recarregar a página.
- [ ] Sincronizar a nova ordem com os participantes autorizados e indicar falha caso o servidor não confirme o salvamento.
- [ ] Destacar o próximo participante a agir e manter a ordem dos demais visível.
- [ ] Quando não houver mapa carregado, deixar a área central vazia clicável; ao Mestre clicar nela, abrir **Escolher mapa**.
- [ ] Listar todos os mapas criados pelo Mestre e disponíveis para a campanha; selecionar um carrega-o na área central.
- [ ] Não abrir o seletor ao clicar em áreas vazias de um mapa já carregado.
- [ ] Adaptar o seletor ao celular e retornar ao mapa maximizado depois da escolha.
