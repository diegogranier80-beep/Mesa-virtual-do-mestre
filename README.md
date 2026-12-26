# Mesa Virtual do Mestre

Base inicial do aplicativo de mesa virtual para D&D 5e (2024), em português.

## O que já está incluído
- Painel local de preparação e condução de sessão.
- Rolagem de dados d4, d6, d8, d10, d12, d20 e d100, com múltiplos dados e histórico.
- Testes de atributo/perícia com detalhamento do d20, atributo e proficiência.
- Testes contra a morte com acompanhamento de sucessos e fracassos.
- Biblioteca local de áudio por categorias, com importação de arquivos do Mestre e controle de volume.
- Iniciativa editável e controle simples de encontros.
- Anotações rápidas salvas neste navegador.
- Área para carregar e visualizar um mapa localmente.
- Acesso à ficha original preservada em `legacy/Ficha-DnD-original.html`.

## Executar no computador
Requer Node.js 20 ou superior.

```bash
npm install
npm run dev
```

Abra o endereço local exibido pelo Vite.

## Importante: estado do projeto
Esta é uma **base inicial utilizável para preparar uma sessão local**, com biblioteca de áudio e ferramentas de rolagem em desenvolvimento. A biblioteca aceita arquivos importados e toca localmente; ainda não transmite áudio aos jogadores. O Pocket Bard permanece um serviço externo: seu catálogo proprietário não é copiado para o projeto. Ainda não há contas, salas online, sincronização em tempo real, permissões Mestre/Jogador, WebRTC/OBS ou APK compilado. A estratégia de sincronização offline/online das fichas está em `docs/ONLINE-SYNC.md`; os demais recursos estão descritos em `docs/ROADMAP.md` e precisam de backend e testes próprios.

## Estrutura
- `legacy/`: arquivo original preservado, sem reescrever sua ficha.
- `src/`: painel da mesa.
- `public/`: manifesto e recursos estáticos.
- `docs/`: arquitetura e próximos passos.
