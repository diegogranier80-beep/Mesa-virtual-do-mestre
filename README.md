# Mesa Virtual do Mestre

Base inicial do aplicativo de mesa virtual para D&D 5e (2024), em português.

## O que já está incluído
- Painel local de preparação e condução de sessão.
- Rolagem de dados d4, d6, d8, d10, d12, d20 e d100, com múltiplos dados e histórico.
- Testes de atributo/perícia com detalhamento do d20, atributo e proficiência.
- Testes contra a morte com acompanhamento de sucessos e fracassos.
- Console de áudio local com cenas, camadas independentes de música/ambiente/efeitos, controles de intensidade, estados de exploração/combate/vitória e importação de arquivos próprios.
- Iniciativa editável e controle simples de encontros.
- Anotações rápidas salvas neste navegador.
- Área para carregar e visualizar um mapa localmente, com zoom, pan e grade configurável.
- Painel vertical de biblioteca de texturas, com categorias, miniaturas iniciais ilustrativas e importação de imagens próprias.
- Alternância entre editor e prévia local do jogador, com listas de Tokens de jogadores/NPCs, aba Criar Tokens, opção de colocar/retirar do mapa e indicadores de CA/PV sob os Tokens presentes.
- Protótipo local de paredes com hitbox retangular desenhada por arrasto e prévia de visão escura para jogadores.
- Protótipo local de fontes de luz com alcance configurável em metros e bloqueio por hitboxes de paredes.
- Acesso à ficha original preservada em `legacy/Ficha-DnD-original.html`.

## Executar no computador
Requer Node.js 20 ou superior.

```bash
npm install
npm run dev
```

Abra o endereço local exibido pelo Vite.

## Importante: estado do projeto
Esta é uma **base inicial utilizável para preparar uma sessão local**, com biblioteca de áudio e ferramentas de rolagem em desenvolvimento. O console aceita arquivos importados e toca localmente em camadas; ainda não transmite áudio aos jogadores. O Pocket Bard permanece um serviço externo: seu catálogo proprietário não é copiado para o projeto. Ainda não há contas, salas online, sincronização em tempo real, permissões Mestre/Jogador, WebRTC/OBS ou APK compilado. A biblioteca de texturas e os Tokens desta etapa ainda são protótipos locais: as miniaturas iniciais são padrões visuais ilustrativos, texturas importadas ficam disponíveis apenas durante a sessão atual do navegador e ainda não são aplicadas/pintadas no mapa. A prévia Mestre/Jogadores, os Tokens, as paredes e as luzes ainda funcionam somente neste navegador: não são transmitidas aos jogadores nem protegidas por permissões de servidor. A estratégia de sincronização offline/online das fichas está em `docs/ONLINE-SYNC.md`; os demais recursos estão descritos em `docs/ROADMAP.md` e precisam de backend e testes próprios.

## Estrutura
- `legacy/`: arquivo original preservado, sem reescrever sua ficha.
- `src/`: painel da mesa.
- `public/`: manifesto e recursos estáticos.
- `docs/`: arquitetura e próximos passos.
