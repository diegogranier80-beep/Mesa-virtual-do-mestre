# Requisitos consolidados — Mesa Virtual do Mestre

Este documento consolida os pedidos e correções registrados nas conversas do projeto. Ele diferencia o que já existe no protótipo, o que foi confirmado para desenvolvimento e o que ainda depende de decisão. Não tratar itens planejados como funcionalidades prontas.

## 1. Princípios obrigatórios

- Aplicação em português, para D&D 5e 2024, com suporte real a PC e celular.
- Interface escura, medieval/fantasia, discreta e funcional; evitar excesso de cores.
- Área de trabalho ampla, preferencialmente tela cheia, com mapa como foco durante a sessão.
- Painéis recolhíveis e redimensionáveis, controles contextuais e acesso rápido às ferramentas. A organização final (fixa, personalizável ou híbrida) ainda não foi escolhida pelo usuário.
- Mestre e jogadores têm interfaces e permissões diferentes.
- Não redesenhar nem substituir a ficha original. Preservar o HTML legado e integrá-lo por adaptador.
- Não inventar imagens de bordas de Tokens. Aguardar os arquivos de bordas que o usuário enviará.
- Distinguir sempre protótipo local, funcionalidade testada e funcionalidade online.

## 2. Mesa e interface

- Mapa ocupa a maior parte da tela; controles secundários não devem esmagá-lo.
- Painéis laterais e inferior podem ser recolhidos e, idealmente, redimensionados.
- Ferramentas contextuais mostram propriedades do elemento selecionado.
- Modo imersivo oculta a maior parte da interface, mantendo controles essenciais.
- PC: mouse e atalhos quando fizer sentido. Celular: toque, gestos e painéis em gavetas/janelas.
- Layout do Mestre contém ferramentas completas; layout do jogador é mais limpo e limitado às permissões públicas.
- A interface deve ser inspirada em padrões de mesas virtuais e editores conhecidos, sem copiar visual ou marca de outro aplicativo.

## 3. Personagens, fichas e Tokens

### Personagens e fichas
- Criar personagem deve ser o fluxo principal; Token é a representação visual de um personagem ou criatura, não um cadastro independente.
- Associar a ficha original ao personagem. Mestre pode abrir e editar as fichas da campanha; jogadores não podem abrir fichas de outros personagens.
- Preservar o arquivo de ficha existente e seu layout/funções. Integração por adaptador, sem reconstrução da ficha.
- NPCs/criaturas podem ter ficha própria, sem exigir a ficha de personagem jogador.
- O cadastro atual de Token com nome/CA/PV independente deve ser substituído por fluxo de personagem/ficha + configuração visual do Token.

### Aparência e gerenciamento
- Formatos confirmados: circular, quadrado e hexagonal.
- Imagem do Token configurável/importável; permitir redimensionar, girar, duplicar, excluir e trocar formato.
- Bordas ficam adiadas até o usuário enviar as imagens. Não criar bordas provisórias nem selecionar modelos por conta própria.
- Listas de jogadores e NPCs separadas e recolhíveis; NPCs normalmente podem começar circulares, mas a forma é configurável.
- Tokens da lista devem ser arrastáveis diretamente para o mapa.
- Todo Token novo começa furtivo. O Mestre desativa furtividade quando desejar revelar.
- Mestre vê todos os Tokens, inclusive furtivos. Jogadores veem apenas Tokens públicos; Tokens furtivos e NPCs fora do mapa não são enviados/visíveis aos jogadores.
- Jogadores não abrem fichas. O Mestre controla fichas e permissões.
- No mapa, Tokens presentes mostram barras/indicadores de CA e PV abaixo deles; valores devem vir dos dados da ficha, não de cadastro duplicado.
- Não confundir movimento de Tokens com movimento de itens/objetos do mapa.

### Movimento dos Tokens
- Mestre pode mover qualquer Token; jogador só pode mover o próprio.
- Movimento deve funcionar por mouse e toque. O usuário já definiu posições intermediárias em incrementos de 0,5 m, incluindo posições no meio de linhas e interseções de quatro quadrados.
- Ao arrastar, mostrar trajetória da origem ao destino, marcadores e distância em metros; o número deve permanecer legível e nunca ficar de cabeça para baixo.
- Mestre deve poder acompanhar em tempo real a trajetória que um jogador está desenhando antes da confirmação.
- A regra de custo para diagonais (distância real ou custo fixo) continua pendente. Não assumir.

## 4. Criação de objetos e edição de mapas

São áreas independentes:

1. **Criador de Objetos:** cria e configura itens reutilizáveis.
2. **Editor de Mapas:** posiciona e organiza os itens já criados.

### Criador de Objetos
- Criar objetos como paredes, pisos/chãos, portas, luminárias, móveis, decoração, natureza e outros elementos.
- A importação da imagem/textura ocorre durante a criação do item: primeiro criar/configurar o item, depois escolher ou importar a textura solicitada.
- A biblioteca inicial deve conter texturas apenas para chãos. As demais categorias devem começar vazias. Não preencher paredes, portas, móveis, decoração, iluminação, natureza ou outros com texturas ilustrativas/predefinidas.
- Os itens criados ficam disponíveis numa biblioteca para uso no Editor de Mapas.
- Paredes são objetos próprios, não apenas texturas diferentes: finas e alongadas, esticáveis para representar comprimentos variados.
- Configurar a hitbox da parede no próprio Criador de Objetos, não desenhando-a posteriormente no mapa.
- O usuário ainda precisa decidir se um objeto poderá ter várias hitboxes independentes (por exemplo, visão e luz) e como estados como porta aberta/fechada alteram propriedades.

### Editor de Mapas
- Arrastar objetos e chãos da biblioteca para o mapa. Item recém-inserido começa ocupando um quadrado e pode ser esticado/redimensionado para vários quadrados.
- PC: arrastar com botão esquerdo. Celular: toque e arrasto.
- Movimento visual fluido durante o arrasto; ao soltar, encaixar conforme o modo escolhido.
- **Travado:** segue a grade.
- **Livre:** permite escolher incremento de movimento ou posicionamento livre.
- Os modos Travado/Livre são para itens e chãos; não aplicar essa regra automaticamente aos Tokens.
- Permitir mover, esticar, redimensionar, girar, duplicar, excluir, organizar camadas e bloquear elementos.
- Ferramentas de desfazer/refazer.
- Grade configurável; o tamanho da grade deve representar a escala do mapa.
- Zoom de 10% a 1000%, digitável, com ajustes de 10 e 50 e controle por roda.
- Pan do mapa sem conflitar com arrastar objetos.

### Projetos de mapa
- Salvar mapas como projetos editáveis, reabrir e continuar editando.
- Exportar imagem PNG/JPG e projeto editável.
- Importar projeto preservando elementos separados, camadas, hitboxes, posições e configurações.
- Importar PNG/JPG como imagem-base para edição.
- Biblioteca para organizar e reutilizar mapas em campanhas.
- Manter exatamente as 3 versões mais recentes por mapa. Ao salvar a quarta, excluir a mais antiga somente depois que a nova salvar corretamente. Permitir abrir/restaurar versões mantidas.

## 5. Paredes, visão escura e iluminação

- Hitbox de parede é definida no Criador de Objetos por seleção retangular arrastando, não por detecção automática de contorno.
- Hitbox bloqueia visão e propagação de luz, mas não necessariamente movimento/colisão de Tokens.
- Mestre vê o mapa normalmente e sem escurecimento.
- Jogadores continuam vendo a imagem do mapa inteiro, mas áreas sem iluminação ficam escurecidas, não totalmente pretas.
- Áreas atrás das paredes continuam visíveis como mapa, porém permanecem escuras; paredes bloqueiam visão clara e luz.
- Visão escura simples baseada em quadrados da grade; sem simulação realista de sombras, reflexos ou física.
- Luminárias (tochas, velas, braseiros, cristais etc.) têm alcance configurável em metros.
- Luz clareia quadrados dentro do alcance; hitboxes de paredes bloqueiam a luz.
- Visibilidade dos jogadores deve ser calculada e autorizada individualmente no servidor; não basta esconder elementos no frontend.

## 6. Régua

- Manter somente a régua de distância como ferramenta de medição.
- Não criar catálogo de magias, modelos automáticos de áreas de efeito, cones de magia ou integração de regras de magias. O usuário explicitamente reduziu o pedido à régua.
- Medir em metros, arrastando no mapa, com atualização em tempo real.
- Permitir trajetos com pontos intermediários e exibir segmentos e distância total.
- Compatível com mouse e toque; usar escala configurada da grade (por exemplo, 1 quadrado = 1 metro quando configurado).

## 7. Sons e áudio

- Console organizado por cenas e camadas independentes: música, ambiente e efeitos.
- Categorias previstas: ambientes, monstros, combate, cotidiano, natureza, suspense/terror/perseguição.
- Mestre controla quais sons são compartilhados; volume individual por jogador pode ser configurado.
- Pode importar áudios próprios/licenciados. Não copiar catálogo proprietário do Pocket Bard.
- Persistir áudios na nuvem e sincronizar reprodução entre participantes.
- A versão local atual usa arquivos importados temporariamente na sessão do navegador; não é biblioteca permanente nem áudio online.

## 8. Dados, testes e combate

- Dados d4, d6, d8, d10, d12, d20 e d100; combinar quantidades e tipos, mostrar cada resultado e soma, histórico e rolagens secretas do Mestre.
- Testes devem mostrar a fórmula usada: dado, atributo (FOR/DES/CON/INT/SAB/CAR), perícia, proficiência e bônus.
- Testes contra a morte, com sucessos/fracassos e regras de 1 e 20 naturais.
- Iniciativa, encontros, turnos e integração com personagens e NPCs.
- Quando a ficha for integrada, dados de combate e indicadores CA/PV devem usar a fonte de dados da ficha.

## 9. Notas e ferramentas auxiliares

- Notas com organização semelhante ao Obsidian: pastas, mover notas, categorias e conteúdo privado/compartilhado.
- Categorias previstas: personagens, NPCs, criaturas, lugares, missões, segredos, resistências, magias e outras.
- Calculadora rápida acessível em qualquer tela.

## 10. Salas online, contas e transmissão

- Mestre cria campanha/sala; jogadores entram por código/convite.
- Autenticação por Google e e-mail/senha.
- Sincronização em tempo real de mapa, Tokens, posições, visibilidade, dados, iniciativa, combate e áudio.
- Jogadores só recebem dados públicos autorizados; dados secretos e fichas de terceiros não são entregues ao cliente.
- Backend aplica permissões por usuário/campanha; políticas de banco (por exemplo, RLS) são obrigatórias.
- Transmissão opcional de tela, câmera, microfone e áudio do computador; OBS privado faz parte do cenário de uso citado pelo usuário.
- Considerar armazenamento local e nuvem. Usuário escolhe pasta local para organizar campanhas, mapas, texturas, Tokens, sons e backups.
- Fichas sincronizadas entre dispositivos na conta de cada jogador; integração opcional com Google Drive individual.
- Atualizações do aplicativo podem substituir arquivos antigos do programa após verificação, mas nunca apagar dados pessoais/projetos.
- Avaliar empacotamento Android/APK após a versão web estar estável.

## 11. Estado verificado no repositório nesta auditoria

O repositório atual ainda é um protótipo local Vite, sem backend, autenticação, salas ou sincronização.

Já existe parcialmente:
- Painel com navegação, dados, iniciativa, encontros e notas locais.
- Teste de atributo/perícia e teste contra a morte locais.
- Console de áudio local com cenas/camadas e importação temporária.
- Carregamento de imagem de mapa, zoom, pan e grade.
- Protótipo local de paredes retangulares e iluminação simples.
- Listas e Tokens simplificados locais, sem ligação com fichas.
- Régua adicionada ao código e sintaxe JavaScript verificada, mas ainda sem teste funcional/visual no navegador.

Divergências que precisam ser corrigidas:
- A biblioteca atual contém texturas ilustrativas de paredes, portas, objetos e decoração; manter somente os exemplos de chão e deixar as outras categorias vazias.
- A importação atual está numa biblioteca genérica do Editor; mover o fluxo para o Criador de Objetos, durante a criação do item.
- O formulário atual cria Tokens independentes com CA/PV manuais e furtividade desligada; isso contradiz o fluxo de personagem/ficha e o padrão furtivo. Substituir por criação de personagem/ficha e configuração de Token vinculado.
- A sidebar de gerenciamento de Tokens está indevidamente condicionada à prévia local de jogador; gerenciamento pertence ao Mestre.
- O modo jogador atual é apenas uma prévia local, não uma sessão segura.
- O sistema atual de paredes é desenhado diretamente no mapa; a hitbox deverá ser configurada no Criador de Objetos.
- Áudio, mapa, Tokens, paredes, luzes e régua não estão sincronizados online.
- O HTML legado da ficha está preservado, mas não integrado.

## 12. Decisões ainda pendentes

- Organização final dos painéis: fixa, totalmente personalizável ou híbrida.
- Múltiplas hitboxes independentes por objeto e comportamento de portas abertas/fechadas.
- Custo de deslocamento diagonal dos Tokens.
- Confirmar o arquivo de ficha de referência correto entre os arquivos legados enviados, antes de fazer integração.
- Definir backend/serviços e limites de armazenamento quando a arquitetura online for iniciada.



## 13. Requisitos adicionais confirmados em 27/12/2026

### Interface de mapa em tela cheia
- Na Transmissão do Mapa, o mapa deve ocupar toda a área útil da janela, sem ficar confinado a um quadro pequeno ou encolhido para acomodar menus.
- Ferramentas, zoom, controles e painéis devem ficar em barras/painéis flutuantes nos cantos ou laterais, sobre o mapa.
- Painéis de Tokens, objetos e ferramentas devem poder ser recolhidos; abri-los não deve reduzir permanentemente a área principal do mapa.
- A interface deve usar a mesma lógica responsiva no PC e no celular; no celular, controles podem virar gavetas/painéis sobrepostos.
- A tela de Criação de Mapas também deve privilegiar uma área de trabalho ampla, com biblioteca e ferramentas recolhíveis/flutuantes em vez de consumir a maior parte do espaço.

### Redimensionamento de imagens e objetos já colocados
- Qualquer imagem ou objeto já colocado no mapa deve poder ser redimensionado depois da colocação.
- Alças nas laterais esquerda/direita alteram a largura; alças superior/inferior alteram a altura; alças nos quatro cantos alteram ambas.
- Largura e altura devem poder ser alteradas independentemente, sem forçar proporção, salvo quando o usuário escolher explicitamente travar a proporção.
- O redimensionamento deve funcionar por mouse e toque e persistir as dimensões ao soltar.

### Repetir ou esticar imagem
- Cada imagem/objeto com textura deve oferecer escolha individual entre **Repetir (Tile/Repeat)** e **Esticar (Stretch)**.
- Repetir: preencher a área repetindo a textura, sem deformar cada repetição.
- Esticar: ampliar a imagem para preencher toda a área, permitindo deformação proporcional conforme largura/altura definidas.
- A escolha deve permanecer salva no projeto e ser editável depois.

### Escala e tamanho inicial
- Toda imagem/objeto colocado no mapa começa com tamanho de **1 m × 1 m** (um quadrado de 1 metro por 1 metro), adaptado à escala da grade atual.
- O tamanho inicial é apenas um padrão: depois de colocado, pode ser ampliado/reduzido livremente em largura e altura.
- Se a escala da grade for alterada, a relação entre quadrados e metros deve continuar clara; não interpretar pixels como metros sem conversão pela escala configurada.
- Imagens-base de mapas podem naturalmente ter dimensões maiores e não devem ser forçadas a 1 m × 1 m.
