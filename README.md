# Mesa Virtual do Mestre

Base inicial do aplicativo de mesa virtual para D&D 5e (2024), em português.

## O que já está incluído
- Painel local de preparação e condução de sessão.
- Rolagem de dados d4, d6, d8, d10, d12, d20 e d100, com múltiplos dados e histórico.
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
Esta é uma **base inicial utilizável para preparar e conduzir uma sessão local**, não uma plataforma multiplayer pronta. Ainda não há contas, salas online, sincronização em tempo real, permissões Mestre/Jogador, WebRTC/OBS ou APK compilado. Esses recursos estão descritos em `docs/ROADMAP.md` e precisam de backend e testes próprios.

## Estrutura
- `legacy/`: arquivo original preservado, sem reescrever sua ficha.
- `src/`: painel da mesa.
- `public/`: manifesto e recursos estáticos.
- `docs/`: arquitetura e próximos passos.
