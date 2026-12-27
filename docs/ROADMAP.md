# Roadmap — Mesa Virtual do Mestre

## Fase 1 — base local
- [x] Preservar o HTML original da ficha.
- [x] Painel local com dados, iniciativa, encontros, notas e mapa.
- [ ] Integrar o painel diretamente aos dados da ficha original.
- [ ] Testes em navegadores móveis e desktop.

## Fase 2 — mesa online
- [ ] Supabase Auth: contas e entrada por convite/código de sala.
- [ ] Modelo de dados para campanhas, participantes, personagens, fichas, notas e permissões.
- [ ] Regras de acesso: Mestre administra a campanha; jogador altera somente a própria ficha e conteúdos permitidos.
- [ ] Supabase Realtime para iniciativa, rolagens, tokens e estado da sessão.
- [ ] Persistência de mapas e imagens em Storage.
- [ ] Testes de segurança das políticas RLS.

## Fase 3 — mapa e ferramentas de mesa
- [x] Controles locais de grade, zoom e pan.
- [x] Protótipo local de hitbox retangular de parede, visão escura por quadrados e fontes de luz com alcance configurável.
- [ ] Mapa com camadas e tokens arrastáveis.
- [ ] Persistência de paredes/luzes por projeto de mapa e histórico de versões (3 versões por mapa).
- [ ] Visão escura e bloqueio de visão sincronizados e autorizados no servidor para cada jogador.
- [ ] Visibilidade de tokens e fichas de monstros controlada pelo Mestre.
- [x] Protótipo de testes de atributo/perícia com fórmula visível e testes contra a morte locais.
- [ ] Rolagens compartilhadas e rolagens secretas do Mestre.
- [ ] Histórico sincronizado e mesas individuais dos participantes.
- [ ] Calculadora acessível em todas as telas.

## Fase 4 — áudio e transmissão
- [x] Console de áudio local com cenas, camadas de música/ambiente/efeitos, intensidade, estados de exploração/combate/vitória e importação de arquivos próprios.
- [ ] Persistir arquivos de áudio no Storage e transmitir playback sincronizado por sala.
- [ ] Camadas de ambiente, música e efeitos sincronizadas entre participantes; volume individual por jogador.
- [ ] Integração opcional com fontes externas sem copiar conteúdo protegido.
- [ ] Transmissão de múltiplas telas com uma fonte principal e fontes secundárias.

## Fase 5 — transmissão de tela e aplicativo
- [ ] Transmissão de tela/câmera/microfone com WebRTC e servidor SFU.
- [ ] Avaliar áudio do sistema por plataforma e navegador.
- [ ] Empacotar com Capacitor para Android.
- [ ] Testes de permissões, reconexão, desempenho e dispositivos reais.

## Arquitetura sugerida
- Frontend: HTML/CSS/JavaScript (Vite), preservando o legado.
- Backend: Supabase (Auth, Postgres, Realtime, Storage).
- Mídia em tempo real: WebRTC com SFU.
- Android: Capacitor.

Não colocar chaves privilegiadas do Supabase no frontend. As permissões devem ser aplicadas no banco por RLS, não apenas escondendo botões na interface.


## Sincronização da ficha offline/online
Ver `docs/ONLINE-SYNC.md`: cache local, fila de alterações, revisão remota, resolução de conflitos e regras Mestre/Jogador. A integração do HTML legado ainda precisa ser implementada e testada.
