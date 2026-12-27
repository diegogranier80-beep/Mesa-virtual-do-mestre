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

## Escopo e estado do projeto

O escopo completo, incluindo requisitos confirmados, exclusões, pendências e divergências encontradas, está em [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md). O planejamento de entregas está em [docs/ROADMAP.md](docs/ROADMAP.md).

Esta versão ainda é um protótipo local. A arquitetura definida para a versão final usa armazenamento exclusivamente na nuvem, com um save independente por campanha, fichas editáveis pelo Mestre mesmo quando o jogador estiver offline e sincronização em tempo real. Versões substituídas serão mantidas por 24 horas e apagadas automaticamente após a confirmação do novo salvamento. O payload das fichas será compactado para transferência pela Web. Supabase é a opção inicial a avaliar, mas ainda não há projeto conectado, autenticação, banco remoto, RLS ou sincronização real. O protótipo atual ainda usa localStorage em partes do código; a migração deverá preservar os dados até a confirmação de importação na nuvem. Consulte [docs/ONLINE-SYNC.md](docs/ONLINE-SYNC.md), [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) e [docs/ROADMAP.md](docs/ROADMAP.md) para decisões e pendências.

## Estrutura
- `legacy/`: arquivo original preservado, sem reescrever sua ficha.
- `src/`: painel da mesa.
- `public/`: manifesto e recursos estáticos.
- `docs/`: arquitetura e próximos passos.
